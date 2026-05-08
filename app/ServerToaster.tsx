"use client";

import { useEffect, useRef } from "react";
import toast, { Toaster } from "react-hot-toast";

export function ServerToaster() {
  const lastToastId = useRef(0);

  useEffect(() => {
    const checkToast = () => {
      const match = document.cookie.match(/(?:^|; )server_toast=([^;]*)/);
      if (match) {
        try {
          const rawValue = decodeURIComponent(match[1]);
          const data = JSON.parse(rawValue);
          
          if (data.id && data.id !== lastToastId.current) {
            lastToastId.current = data.id;
            
            if (data.type === 'error') {
              toast.error(data.message, { duration: 4000 });
            } else {
              toast.success(data.message, { duration: 4000 });
            }
            
            // Clear the cookie immediately
            document.cookie = "server_toast=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
          }
        } catch(e) {
          // ignore
        }
      }
    };

    // Check immediately on mount
    checkToast();
    
    // And poll to catch server action updates without full page reloads
    const interval = setInterval(checkToast, 300);
    return () => clearInterval(interval);
  }, []);

  return <Toaster position="top-right" />;
}
