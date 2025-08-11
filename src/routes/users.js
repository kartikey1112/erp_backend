const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');
const { createUser, getUsers, getMe } = require('../controllers/userController');

router.post('/', auth, roleCheck(['CA']), createUser);

router.get('/', auth, getUsers);

router.get('/me', auth, getMe);

module.exports = router;
