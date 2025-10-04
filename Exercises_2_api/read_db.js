const fs = require('fs')

async function readDB(itemFilePath) {
    try {
        const data = await fs.promises.readFile(itemFilePath, 'utf-8')
        return JSON.parse(data || '[]') // returns an empty array if the file is empty
    } catch (error) {
        console.error('Error reading file', error)
        return []
    }
}

module.exports = readDB