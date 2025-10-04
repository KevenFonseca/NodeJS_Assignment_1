const fs = require('fs')
const path = require('path')
const readDB = require('./read_db')

const itemFilePath = path.join(__dirname, 'db', 'items.json')
let itemsDB = []

async function initItemsDB() {
    itemsDB = await readDB(itemFilePath)
}
initItemsDB()

function response(res, status, message) {
    res.statusCode = status
    res.setHeader('Content-Type', 'application/json')
    res.end(JSON.stringify(message))
}

// CREATE ITEM
function createItem(req, res){
    let body = []

    req.on('data', (chunk) => {
        body.push(chunk)
    })

    req.on('end', () => {
        body = Buffer.concat(body).toString()
        
        let newItem
        try {
            newItem = JSON.parse(body)
        } catch(error){
            response(res, 400, {message: 'INVALID JSON'})
        }
    
        const {name, price, size} = newItem
        const validSizes = ['small', 'medium', 'large']

        if(!name || typeof name !== 'string' || !price || typeof price !== 'number' || !validSizes.includes(size)) {
            return response(res, 400, {message: 'INVALID FIELDS'})
        }

        newItem.id = itemsDB.length > 0 ? itemsDB[itemsDB.length - 1].id + 1 : 1
        itemsDB.push(newItem)

        fs.writeFile(itemFilePath, JSON.stringify(itemsDB, null, 2), (error) => {
            if (error) return response(res, 500, {message: 'Internal Server Error'})
            
            response(res, 201, newItem)
        })
    })
}

// GET ALL ITEMS 
function getAllItems(req, res){
    fs.readFile(itemFilePath, 'utf-8', (error, data) => {
        if (error) response(res, 500, {message: 'Internal Server Error.'})

        let items = []
        try {
            items = JSON.parse(data || '[]')
        } catch (parseError) {
            items = []
        }

        response(res, 200, items)
    })
}

// GET ONE ITEM 
function getOneItem(req, res, id){
    fs.readFile(itemFilePath, 'utf-8', (error, data) => {
        if (error) response(res, 500, {message: 'Internal Server Error.'})

        let items = []
        try {
            items = JSON.parse(data || '[]')
        } catch (parseError) {
            items = []
        }

        const theItem = items.find(item => item.id == id)

        if (!theItem) return response(res, 404, {message: 'Item not found'})

        response(res, 200, theItem)
    })
}

// UPDATE ITEM
function updateItem(req, res, id){
    let body = []

    req.on('data', (chunk) => {
        body.push(chunk)
    })

    req.on('end', () => {
        body = Buffer.concat(body).toString()

        let updateItemInfo
        try {
            updateItemInfo = JSON.parse(body)
        } catch (error) {
            response(res, 400, {message: 'INVALID JSON'})
        }

        const itemIndex = itemsDB.findIndex(item => item.id === Number(id))

        if (itemIndex === -1) return response(res, 404, {message: 'Item not found'})

        // Update Item
        itemsDB[itemIndex] = {...itemsDB[itemIndex], ...updateItemInfo}

        fs.writeFile(itemFilePath, JSON.stringify(itemsDB, null, 2), (error) => {
            if (error) response(res, 500, {message: 'Internal Server Error.'})

            response(res, 200, {message: 'Item update successfully', item: itemsDB[itemIndex]})
        })
    })
}

// DELETE ITEM
function deleteItem(req, res, id){
    const itemIndex = itemsDB.findIndex(item => item.id === Number(id))

    if (itemIndex === -1) return response(res, 404, {message: 'Item not found'})

    const deletedItem = itemsDB.splice(itemIndex, 1)

    fs.writeFile(itemFilePath, JSON.stringify(itemsDB, null, 2), (error) => {
        if (error) response(res, 500, {message: 'Internal Server Error.'})

        response(res, 200, {message: 'Item deleted successfully', item: deletedItem})
    })
}

module.exports = {
    createItem,
    getAllItems,
    getOneItem,
    updateItem,
    deleteItem
}
