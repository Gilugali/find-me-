import { useState, useEffect, useRef } from 'react';
import { chatAPI } from '../lib/api';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../contexts/AuthContext';
import { ChatMessage } from '../types';

interface ChatRoom {
  id: string;
  type: string;
  name?: string;
  members: Array<{
    user: {
      id: string;
      fullName: string;
      profilePicture?: string;
    };
  }>;
  messages: Array<{
    id: string;
    content: string;
    sender: {
      id: string;
      fullName: string;
    };
    createdAt: string;
  }>;
}

export function Chat() {
  const { user } = useAuth();
  const socket = useSocket();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChatRooms();
  }, []);

  useEffect(() => {
    if (selectedRoom && socket) {
      socket.emit('join-chat', selectedRoom.id);
      loadMessages(selectedRoom.id);
    }

    return () => {
      if (selectedRoom && socket) {
        socket.emit('leave-chat', selectedRoom.id);
      }
    };
  }, [selectedRoom, socket]);

  useEffect(() => {
    if (socket) {
      socket.on('new-message', (data: any) => {
        if (data.chatRoomId === selectedRoom?.id) {
          setMessages((prev) => [...prev, data]);
        }
        loadChatRooms(); // Refresh rooms to update last message
      });
    }

    return () => {
      if (socket) {
        socket.off('new-message');
      }
    };
  }, [socket, selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChatRooms = async () => {
    try {
      const response = await chatAPI.getChatRooms() as { chatRooms: ChatRoom[] };
      setRooms(response.chatRooms);
      if (response.chatRooms.length > 0 && !selectedRoom) {
        setSelectedRoom(response.chatRooms[0]);
      }
    } catch (error) {
      console.error('Failed to load chat rooms:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async (roomId: string) => {
    try {
      const response = await chatAPI.getMessages(roomId) as { messages: ChatMessage[] };
      setMessages(response.messages);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedRoom || !user) return;

    try {
      const message = await chatAPI.createMessage(selectedRoom.id, newMessage) as ChatMessage;
      setMessages((prev) => [...prev, message]);
      setNewMessage('');

      if (socket) {
        socket.emit('send-message', {
          chatRoomId: selectedRoom.id,
          content: newMessage,
          senderId: user.id,
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const getRoomName = (room: ChatRoom) => {
    if (room.type === 'community' && room.name) {
      return room.name;
    }
    if (room.type === 'direct') {
      const otherMember = room.members.find((m) => m.user.id !== user?.id);
      return otherMember?.user.fullName || 'Chat';
    }
    return 'Chat';
  };

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">Chat</h1>

      <div className="flex gap-6 h-[calc(100vh-200px)]">
        {/* Sidebar */}
        <div className="w-1/4 bg-white rounded-lg shadow-md p-4 overflow-y-auto">
          <h2 className="text-lg font-semibold mb-4">Conversations</h2>
          {rooms.length === 0 ? (
            <p className="text-gray-500 text-sm">No conversations yet</p>
          ) : (
            <div className="space-y-2">
              {rooms.map((room) => (
                <button
                  key={room.id}
                  onClick={() => setSelectedRoom(room)}
                  className={`w-full text-left p-3 rounded-lg ${
                    selectedRoom?.id === room.id
                      ? 'bg-primary-100 border-2 border-primary-500'
                      : 'bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <p className="font-medium">{getRoomName(room)}</p>
                  {room.messages[0] && (
                    <p className="text-sm text-gray-500 truncate">
                      {room.messages[0].sender.fullName}: {room.messages[0].content}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white rounded-lg shadow-md flex flex-col">
          {selectedRoom ? (
            <>
              <div className="p-4 border-b">
                <h2 className="text-lg font-semibold">{getRoomName(selectedRoom)}</h2>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((message) => {
                  const isOwn = message.senderId === user?.id;
                  return (
                    <div
                      key={message.id}
                      className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                          isOwn
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-900'
                        }`}
                      >
                        {!isOwn && (
                          <p className="text-xs font-medium mb-1 opacity-75">
                            {message.sender?.fullName}
                          </p>
                        )}
                        <p>{message.content}</p>
                        <p className="text-xs mt-1 opacity-75">
                          {new Date(message.createdAt).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-4 border-t flex gap-2">
                <input
                  type="text"
                  className="flex-1 rounded-md border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      sendMessage();
                    }
                  }}
                />
                <button
                  onClick={sendMessage}
                  className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700"
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-500">
              Select a conversation to start chatting
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

