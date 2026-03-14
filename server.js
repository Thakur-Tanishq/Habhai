const express = require("express")
const http = require("http")
const { Server } = require("socket.io")

const app = express()
const server = http.createServer(app)
const io = new Server(server)

app.get("/", (req,res)=>{
res.sendFile(__dirname + "/index.html")
})

let rooms = {}

io.on("connection",(socket)=>{

socket.on("join",(data)=>{

socket.join(data.room)

socket.room=data.room
socket.name=data.name
socket.color=data.color

if(!rooms[data.room]) rooms[data.room]=0
rooms[data.room]++

io.to(data.room).emit("online",rooms[data.room])

})

socket.on("message",(text)=>{

const id=Math.random().toString(36).slice(2)

io.to(socket.room).emit("message",{
id:id,
name:socket.name,
color:socket.color,
text:text
})

})

socket.on("typing",()=>{
socket.to(socket.room).emit("typing",socket.name)
})

socket.on("seen",(id)=>{
io.to(socket.room).emit("delete",id)
})

socket.on("disconnect",()=>{

if(socket.room){
rooms[socket.room]--
io.to(socket.room).emit("online",rooms[socket.room])
}

})

})

server.listen(3000,()=>{
console.log("Server running")
})