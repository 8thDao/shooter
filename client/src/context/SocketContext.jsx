import { createContext, useEffect, useState, useContext } from 'react';
import io from 'socket.io-client';
import AuthContext from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const { user } = useContext(AuthContext);
    const [socket, setSocket] = useState(null);

    useEffect(() => {
        if (user?.id) {
            const newSocket = io('http://localhost:5000', {
                query: { userId: user.id, username: user.username }
            });
            setSocket(newSocket);

            return () => newSocket.close();
        } else if (!user) {
            if (socket) {
                socket.close();
                setSocket(null);
            }
        }
    }, [user?.id]);

    return (
        <SocketContext.Provider value={socket}>
            {children}
        </SocketContext.Provider>
    );
};

export default SocketContext;
