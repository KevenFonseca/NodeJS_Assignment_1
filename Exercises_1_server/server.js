const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 3000
const HOSTNAME = 'localhost'

const serverHandler = function(req, res) {
    if (req.url === '/index' && req.method === 'GET'){
        const filePath = path.join(__dirname,'view','index.html')
        readFile(filePath, res, 200) // Sucesso
    } else {
        const filePath = path.join(__dirname,'view', 'error.html')
        readFile(filePath, res, 404) // Página não encontrada
    }
}

function readFile(filePath, res, statusCode) {
    fs.readFile(filePath, (err, data) => {
        if (err){
            res.statusCode = 500
            res.setHeader('Content-type', 'text/plain')
            res.end('Server internal error')
        } else {
            res.statusCode = statusCode
            res.setHeader('Content-type', 'text/html')
            res.end(data)
        }
    })
}

const server = http.createServer(serverHandler)

server.listen(PORT, () => {
    console.log(`Server is listening on ${HOSTNAME}:${PORT}`)
})