// Validation utilities for timesheet functionality

export const VALIDATION_RULES = {
    MAX_HOURS_PER_DAY: 8,
    MAX_HOURS_PER_WEEK: 40,
    MIN_HOURS_INCREMENT: 0.5
};

export const validateDailyHours = (hours) => {
    const parsedHours = parseFloat(hours);
    
    if (isNaN(parsedHours)) {
        return { isValid: false, message: 'Please enter a valid number' };
    }
    
    if (parsedHours < 0) {
        return { isValid: false, message: 'Hours cannot be negative' };
    }
    
    if (parsedHours > VALIDATION_RULES.MAX_HOURS_PER_DAY) {
        return { isValid: false, message: `Maximum ${VALIDATION_RULES.MAX_HOURS_PER_DAY} hours per day allowed` };
    }
    
    // Check for valid increments (0.5 hours)
    if (parsedHours % VALIDATION_RULES.MIN_HOURS_INCREMENT !== 0) {
        return { isValid: false, message: 'Please enter hours in 0.5 hour increments' };
    }
    
    return { isValid: true, message: '' };
};

export const validateWeeklyHours = (timeEntries) => {
    const totalHours = Object.values(timeEntries).reduce((sum, hours) => {
        return sum + (parseFloat(hours) || 0);
    }, 0);
    
    if (totalHours > VALIDATION_RULES.MAX_HOURS_PER_WEEK) {
        return { 
            isValid: false, 
            message: `Total weekly hours cannot exceed ${VALIDATION_RULES.MAX_HOURS_PER_WEEK} hours. Current total: ${totalHours}`,
            totalHours 
        };
    }
    
    return { isValid: true, message: '', totalHours };
};

export const validateTimesheetForm = (formData) => {
    const errors = {};
    
    // Required field validations
    if (!formData.project_id) {
        errors.project_id = 'Please select a project';
    }
    
    if (!formData.reporting_manager_id) {
        errors.reporting_manager_id = 'Please select a reporting manager';
    }
    
    if (!formData.week_start_date) {
        errors.week_start_date = 'Week start date is required';
    }
    
    if (!formData.week_end_date) {
        errors.week_end_date = 'Week end date is required';
    }
    
    // Validate individual daily hours
    const dailyFields = ['monday_hrs', 'tuesday_hrs', 'wednesday_hrs', 'thursday_hrs', 'friday_hrs', 'saturday_hrs', 'sunday_hrs'];
    
    dailyFields.forEach(field => {
        const dayName = field.replace('_hrs', '');
        const validation = validateDailyHours(formData[field] || 0);
        if (!validation.isValid) {
            errors[field] = validation.message;
        }
    });
    
    // Validate weekly total
    const timeEntries = {
        monday: formData.monday_hrs || 0,
        tuesday: formData.tuesday_hrs || 0,
        wednesday: formData.wednesday_hrs || 0,
        thursday: formData.thursday_hrs || 0,
        friday: formData.friday_hrs || 0,
        saturday: formData.saturday_hrs || 0,
        sunday: formData.sunday_hrs || 0
    };
    
    const weeklyValidation = validateWeeklyHours(timeEntries);
    if (!weeklyValidation.isValid) {
        errors.weekly_total = weeklyValidation.message;
    }
    
    // Check if any hours are entered
    if (weeklyValidation.totalHours === 0) {
        errors.no_hours = 'Please enter at least some hours for the week';
    }
    
    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        totalHours: weeklyValidation.totalHours
    };
};

export const formatHours = (hours) => {
    const parsedHours = parseFloat(hours);
    if (isNaN(parsedHours)) return '0.0';
    return parsedHours.toFixed(1);
};

export const calculateWeekDates = (startDate) => {
    const dates = [];
    const start = new Date(startDate);
    
    for (let i = 0; i < 7; i++) {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        dates.push(date);
    }
    
    return dates;
};

export const getCurrentWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay();
    
    // Calculate Monday of current week
    const diff = today.getDate() - currentDay + (currentDay === 0 ? -6 : 1);
    const monday = new Date(today.setDate(diff));
    
    // Calculate Sunday of current week
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    
    return {
        weekStart: monday.toISOString().split('T')[0],
        weekEnd: sunday.toISOString().split('T')[0],
        dates: calculateWeekDates(monday)
    };
};

export const isWeekend = (date) => {
    const day = new Date(date).getDay();
    return day === 0 || day === 6; // Sunday or Saturday
};

export const getWeekNumber = (date) => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};