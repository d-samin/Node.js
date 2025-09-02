const express = require('express');
const joi = require('joi');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3000;
const pathFile = path.join(__dirname, 'person.json');

let users = JSON.parse(fs.readFileSync(pathFile));
let userId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;

const userSchema = joi.object({
    name: joi.string().min(2).required(),
    surname: joi.string().min(4).required(),
    age: joi.number().min(1).max(150),
    city: joi.string().min(3)
});

function validateUser(req, res, next) {
    const { error } = userSchema.validate(req.body);
    if (error) {
        return res.status(400).send({ error: error.details });
    }
    next();
}

function saveUsers() {
    fs.writeFileSync(pathFile, JSON.stringify(users, null, 2));
}

function findUser(id) {
    return users.find(u => u.id === Number(id));
}

app.use(express.json());

app.get('/users', (req, res) => {
    res.send({ users });
});

app.get('/users/:id', (req, res) => {
    const user = findUser(req.params.id);
    if (!user) return res.status(404).send({ error: "User not found" });
    res.send({ user });
});

app.post('/users', validateUser, (req, res) => {
    const user = { id: userId++, ...req.body };
    users.push(user);
    saveUsers();
    res.send({ user });
});

app.put('/users/:id', validateUser, (req, res) => {
    const user = findUser(req.params.id);
    if (!user) return res.status(404).send({ error: "User not found" });

    Object.assign(user, req.body); 
    saveUsers();
    res.send({ user });
});

app.delete('/users/:id', (req, res) => {
    const userIndex = users.findIndex(u => u.id === Number(req.params.id));
    if (userIndex === -1) return res.status(404).send({ error: "User not found" });

    const [removedUser] = users.splice(userIndex, 1);
    saveUsers();
    res.send({ user: removedUser });
});

app.listen(port, () => console.log(`Server running on port ${port}`));
