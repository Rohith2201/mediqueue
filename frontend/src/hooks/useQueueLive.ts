import { useEffect } from 'react';
import { Client, type IMessage } from '@stomp/stompjs';
import { useQueryClient } from '@tanstack/react-query';
import type { QueueSnapshot } from '../types';

interface UseQueueLiveParams {
  doctorId: number;
  date: string;
  queryKey: readonly unknown[];
}

function toWsUrl(baseUrl: string): string {
  if (baseUrl.startsWith('https://')) {
    return `${baseUrl.replace('https://', 'wss://')}/ws`;
  }
  return `${baseUrl.replace('http://', 'ws://')}/ws`;
}

export function useQueueLive({ doctorId, date, queryKey }: UseQueueLiveParams) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (doctorId <= 0) {
      return;
    }

    const apiBaseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:8080';
    const client = new Client({
      brokerURL: toWsUrl(apiBaseUrl),
      reconnectDelay: 5000,
    });

    client.onConnect = () => {
      client.subscribe(`/topic/queue/${doctorId}`, (message: IMessage) => {
        const payload = JSON.parse(message.body) as QueueSnapshot;
        if (payload.date !== date) {
          return;
        }
        queryClient.setQueryData(queryKey, payload);
      });
    };

    client.activate();

    return () => {
      client.deactivate();
    };
  }, [date, doctorId, queryClient, queryKey]);
}
