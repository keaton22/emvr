"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var dotenv = __importStar(require("dotenv"));
dotenv.config();
var express_1 = __importDefault(require("express"));
var http_1 = require("http");
var socket_io_1 = require("socket.io");
var types_1 = require("@definitions/stimuli/types");
var app = (0, express_1.default)();
var port = Number(process.env.PORT);
var server = (0, http_1.createServer)(app);
var io = new socket_io_1.Server(server, {
    cors: {
        origin: 'http://localhost:3000',
        methods: ['GET', 'POST'],
    },
});
app.get('/', function (request, response) {
    response.send('<h1>Hello WebSockets!</h1>');
});
// when a websockets client connects (hits the site)
io.on('connection', function (socket) {
    console.log('client connected!');
    // when a message is received relating to 'haptic' stimuli
    socket.on(types_1.HapticDefinitionKey, function (message) {
        var nextMessage;
        // determine what kind of message to send next
        switch (message.action) {
            // if the last message was a 'request', then forward that 'request' to the 'passenger'
            case 'REQUEST':
                nextMessage = {
                    sender: 'SERVER',
                    recipient: 'PASSENGER',
                    action: 'REQUEST',
                    payload: message.payload,
                };
                break;
            // if the last message was a 'response', then forward that 'response' to the 'pilot'
            case 'RESPOND':
                nextMessage = {
                    sender: 'SERVER',
                    recipient: 'PILOT',
                    action: 'RESPOND',
                    payload: message.payload,
                };
                break;
            // if the last message didn't use a valid verb, then throw an error
            default:
                console.error("The 'verb' sent in the websocket message isn't valid");
                break;
        }
        // send the appropriate websockets message
        io.emit(types_1.HapticDefinitionKey, nextMessage);
    });
    socket.on(types_1.VisualDefinitionKey, function (message) {
        var nextMessage;
        switch (message.action) {
            // if the last message was a 'request', then forward that 'request' to the 'passenger'
            case 'REQUEST':
                nextMessage = {
                    sender: 'SERVER',
                    recipient: 'PASSENGER',
                    action: 'REQUEST',
                    payload: message.payload,
                };
                break;
            // if the last message was a 'response', then forward that 'response' to the 'pilot'
            case 'RESPOND':
                nextMessage = {
                    sender: 'SERVER',
                    recipient: 'PILOT',
                    action: 'RESPOND',
                    payload: message.payload,
                };
                break;
            // if the last message didn't use a valid verb, throw an error
            default:
                console.error("The 'verb' sent in the websocket message isn't valid");
                break;
        }
        io.emit(types_1.VisualDefinitionKey, nextMessage);
    });
});
server.listen(port, function () {
    console.log("server running on port ".concat(port));
});
