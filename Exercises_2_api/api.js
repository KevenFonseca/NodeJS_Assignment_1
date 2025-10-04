const http = require('http')
const apiController = require('./api_controller')

const PORT = 3000
const HOSTNAME = 'localhost'

const apiHandler = function(req, res){
    res.setHeader('Content-type', 'application/json')

    const urlParts = req.url.split('/').filter(Boolean)

    if (urlParts[0] === 'item')
        if (urlParts.length === 1 && req.method === 'POST'){
            return apiController.createItem(req, res)
        } else if (urlParts.length === 1 && req.method === 'GET'){
            return apiController.getAllItems(req, res)
        } else if (urlParts.length === 2 && req.method === 'GET'){
            return apiController.getOneItem(req, res, urlParts[1])
        } else if (urlParts.length === 2 && req.method === 'PUT'){
            return apiController.updateItem(req, res, urlParts[1])
        } else if (urlParts.length === 2 && req.method === 'DELETE'){
            return apiController.deleteItem(req, res, urlParts[1])
        } 
        else {
            res.statusCode = 404
            res.end(JSON.stringify({message: 'Method not supported'}))
        }
    else {
        res.statusCode = 404
        res.end(JSON.stringify({message: 'Page not founded'}))
    }
}

const api = http.createServer(apiHandler)

api.listen(PORT, () => {
    console.log(`Server is listening on ${HOSTNAME}:${PORT}`)
})