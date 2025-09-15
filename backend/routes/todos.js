const express = require('express');
const Todo = require('../models/todo');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Get all todos for a user
router.get('/', protect, async (req, res) => {
    try {
        const todos = await Todo.find({ user: req.user._id }).sort({ order: 1 });
        res.json(todos);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get a single todo
router.get('/:id', protect, async (req, res) => {
    try {
        const todo = await Todo.findOne({ _id: req.params.id, user: req.user._id });
        
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        
        res.json(todo);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Create a new todo
router.post('/', protect, async (req, res) => {
    try {
        // Get the highest order value to place new todo at the end
        const highestOrderTodo = await Todo.findOne({ user: req.user._id }).sort({ order: -1 });
        const order = highestOrderTodo ? highestOrderTodo.order + 1 : 0;
        
        const todo = new Todo({
            ...req.body,
            user: req.user._id,
            order: order
        });
        
        const newTodo = await todo.save();
        res.status(201).json(newTodo);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update a todo
router.put('/:id', protect, async (req, res) => {
    try {
        const todo = await Todo.findOne({ _id: req.params.id, user: req.user._id });
        
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        
        Object.keys(req.body).forEach(key => {
            todo[key] = req.body[key];
        });
        
        const updatedTodo = await todo.save();
        res.json(updatedTodo);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update todo order (new endpoint)
router.put('/:id/order', protect, async (req, res) => {
    try {
        const { newOrder } = req.body;
        const todo = await Todo.findOne({ _id: req.params.id, user: req.user._id });
        
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        
        // Update the order of all affected todos
        if (newOrder < todo.order) {
            // Moving up in the list
            await Todo.updateMany(
                { 
                    user: req.user._id, 
                    order: { $gte: newOrder, $lt: todo.order } 
                },
                { $inc: { order: 1 } }
            );
        } else if (newOrder > todo.order) {
            // Moving down in the list
            await Todo.updateMany(
                { 
                    user: req.user._id, 
                    order: { $gt: todo.order, $lte: newOrder } 
                },
                { $inc: { order: -1 } }
            );
        }
        
        // Update the current todo's order
        todo.order = newOrder;
        await todo.save();
        
        res.json(todo);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a todo
router.delete('/:id', protect, async (req, res) => {
    try {
        const todo = await Todo.findOne({ _id: req.params.id, user: req.user._id });
        
        if (!todo) {
            return res.status(404).json({ message: 'Todo not found' });
        }
        
        // Update order of remaining todos
        await Todo.updateMany(
            { user: req.user._id, order: { $gt: todo.order } },
            { $inc: { order: -1 } }
        );
        
        await Todo.deleteOne({ _id: req.params.id, user: req.user._id });
        res.json({ message: 'Todo deleted' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;