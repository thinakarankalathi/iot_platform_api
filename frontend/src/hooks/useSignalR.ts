import { useEffect, useRef, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { useAuthStore } from '../context/authStore';

let hubConnection: signalR.HubConnection | null = null;

const getConnection = (token: string) => {
  if (hubConnection) return hubConnection;
  hubConnection = new signalR.HubConnectionBuilder()
    .withUrl('/hubs/sensor', { accessTokenFactory: () => token })
    .withAutomaticReconnect()
    .configureLogging(signalR.LogLevel.Warning)
    .build();
  return hubConnection;
};

export const useSignalR = () => {
  const { token } = useAuthStore();
  const connectionRef = useRef<signalR.HubConnection | null>(null);

  useEffect(() => {
    if (!token) return;
    const conn = getConnection(token);
    connectionRef.current = conn;

    if (conn.state === signalR.HubConnectionState.Disconnected) {
      conn.start().catch(console.error);
    }

    return () => {
      // Don't stop shared connection on unmount
    };
  }, [token]);

  const subscribeToParameter = useCallback((parameterId: string) => {
    connectionRef.current?.invoke('SubscribeToParameter', parameterId);
  }, []);

  const unsubscribeFromParameter = useCallback((parameterId: string) => {
    connectionRef.current?.invoke('UnsubscribeFromParameter', parameterId);
  }, []);

  const onNewDataPoint = useCallback((callback: (data: any) => void) => {
    connectionRef.current?.on('NewDataPoint', callback);
    return () => connectionRef.current?.off('NewDataPoint', callback);
  }, []);

  return { subscribeToParameter, unsubscribeFromParameter, onNewDataPoint, connection: connectionRef.current };
};

export const useLiveParameter = (parameterId: string | null, onData: (data: any) => void) => {
  const { token } = useAuthStore();

  useEffect(() => {
    if (!parameterId || !token) return;
    const conn = getConnection(token);

    const handler = (data: any) => {
      if (data.parameterId === parameterId) onData(data);
    };

    const start = async () => {
      if (conn.state === signalR.HubConnectionState.Disconnected) {
        await conn.start();
      }
      conn.on('NewDataPoint', handler);
      await conn.invoke('SubscribeToParameter', parameterId);
    };

    start().catch(console.error);

    return () => {
      conn.off('NewDataPoint', handler);
      conn.invoke('UnsubscribeFromParameter', parameterId).catch(() => {});
    };
  }, [parameterId, token, onData]);
};
