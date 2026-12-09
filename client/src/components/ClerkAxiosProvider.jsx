
import { useEffect } from 'react';
import { useAuth as useClerkAuth } from "@clerk/react";
import api from '../services/api';

export default function ClerkAxiosProvider({ children }) {
  const { getToken } = useClerkAuth();

  useEffect(() => {
    const interceptorId = api.interceptors.request.use(
      async (config) => {
        const token = await getToken();

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    return () => {
      api.interceptors.request.eject(interceptorId);
    };
  }, [getToken]);

  return children;
}
