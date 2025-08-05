import { io } from 'socket.io-client';

class RealtimeService {
  constructor() {
    this.socket = null;
    this.isConnected = false;
    this.listeners = new Map();
  }

  connect(userId, role) {
    if (this.socket) {
      this.disconnect();
    }

    const serverUrl = import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_URL || 'http://localhost:9999';
    
    console.log('🔌 Attempting to connect to:', serverUrl);
    
    this.socket = io(serverUrl, {
      transports: ['websocket', 'polling'],
      timeout: 20000,
      forceNew: true,
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    this.socket.on('connect', () => {
      console.log('🔌 Connected to real-time server');
      this.isConnected = true;
      
      // Join user-specific rooms
      this.socket.emit('join-room', { userId, role });
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Disconnected from real-time server');
      this.isConnected = false;
    });

    this.socket.on('connect_error', (error) => {
      console.error('🔌 Connection error:', error);
      this.isConnected = false;
    });

    this.socket.on('reconnect', (attemptNumber) => {
      console.log('🔌 Reconnected after', attemptNumber, 'attempts');
      this.isConnected = true;
    });

    this.socket.on('reconnect_error', (error) => {
      console.error('🔌 Reconnection error:', error);
    });

    this.socket.on('reconnect_failed', () => {
      console.error('🔌 Failed to reconnect to server');
      this.isConnected = false;
    });

    // Set up event listeners
    this.setupEventListeners();
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.isConnected = false;
      this.listeners.clear();
    }
  }

  setupEventListeners() {
    if (!this.socket) return;

    // Appointment events
    this.socket.on('appointment-status-updated', (data) => {
      this.notifyListeners('appointment-status-updated', data);
      this.showNotification(data);
    });

    this.socket.on('new-appointment-request', (data) => {
      this.notifyListeners('new-appointment-request', data);
      this.showNotification(data);
    });

    // Prescription events
    this.socket.on('prescription-updated', (data) => {
      this.notifyListeners('prescription-updated', data);
      this.showNotification(data);
    });

    this.socket.on('prescription-purchased', (data) => {
      this.notifyListeners('prescription-purchased', data);
      this.showNotification(data);
    });

    // Payment events
    this.socket.on('payment-updated', (data) => {
      this.notifyListeners('payment-updated', data);
      this.showNotification(data);
    });

    // System notifications
    this.socket.on('system-notification', (data) => {
      this.notifyListeners('system-notification', data);
      this.showNotification(data);
    });
  }

  addEventListener(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);

    // Return unsubscribe function
    return () => {
      const eventListeners = this.listeners.get(event);
      if (eventListeners) {
        eventListeners.delete(callback);
        if (eventListeners.size === 0) {
          this.listeners.delete(event);
        }
      }
    };
  }

  removeEventListener(event, callback) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
      if (eventListeners.size === 0) {
        this.listeners.delete(event);
      }
    }
  }

  notifyListeners(event, data) {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Error in event listener for ${event}:`, error);
        }
      });
    }
  }

  showNotification(data) {
    // Create a simple notification
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Hospital Management System', {
        body: data.message,
        icon: '/favicon.ico',
        tag: data.type
      });
    }

    // Also show in-app notification
    this.showInAppNotification(data);
  }

  showInAppNotification(data) {
    // Create a toast-like notification element
    const notification = document.createElement('div');
    notification.className = `
      fixed top-4 right-4 z-50 max-w-sm w-full bg-white border border-gray-200 rounded-lg shadow-lg p-4
      transform transition-all duration-300 ease-in-out translate-x-full
    `;
    
    const typeColors = {
      appointment: 'border-l-4 border-l-blue-500',
      prescription: 'border-l-4 border-l-green-500',
      payment: 'border-l-4 border-l-yellow-500',
      purchase: 'border-l-4 border-l-purple-500',
      info: 'border-l-4 border-l-gray-500',
      error: 'border-l-4 border-l-red-500',
      success: 'border-l-4 border-l-green-500'
    };

    notification.className += ` ${typeColors[data.type] || typeColors.info}`;
    
    notification.innerHTML = `
      <div class="flex items-start">
        <div class="flex-1">
          <p class="text-sm font-medium text-gray-900">
            ${data.type.charAt(0).toUpperCase() + data.type.slice(1)} Update
          </p>
          <p class="text-sm text-gray-600 mt-1">
            ${data.message}
          </p>
          <p class="text-xs text-gray-400 mt-2">
            ${new Date(data.timestamp).toLocaleTimeString()}
          </p>
        </div>
        <button class="ml-4 text-gray-400 hover:text-gray-600" onclick="this.parentElement.parentElement.remove()">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>
    `;

    document.body.appendChild(notification);

    // Animate in
    setTimeout(() => {
      notification.classList.remove('translate-x-full');
    }, 100);

    // Auto remove after 5 seconds
    setTimeout(() => {
      notification.classList.add('translate-x-full');
      setTimeout(() => {
        if (notification.parentElement) {
          notification.remove();
        }
      }, 300);
    }, 5000);
  }

  requestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }

  emit(event, data) {
    if (this.socket && this.isConnected) {
      this.socket.emit(event, data);
    }
  }

  getConnectionStatus() {
    return this.isConnected;
  }
}

export default new RealtimeService();