// src/api/attendanceService.js
import axios from 'axios';

const API_URL = 'http://localhost:5550/api/attendance';

export const getAttendanceData = (employeeId, year, month) => {
    return axios.get(`${API_URL}/${employeeId}`, {
        params: {
            year,
            month
        }
    });
};