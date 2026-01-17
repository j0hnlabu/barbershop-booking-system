import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost/api', // Your Laravel URL
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
});

export default api;