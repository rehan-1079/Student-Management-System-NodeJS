class Validator {
    validateEmail(email) {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailPattern.test(email);
    }

    validatePhone(phone) {
        const phonePattern = /^03\d{9}$/;
        return phonePattern.test(phone);
    }

    validateStudentId(studentId) {
        const studentIdPattern = /^STU\d{3}$/;
        return studentIdPattern.test(studentId);
    }

    validateRequiredFields(data) {
        return Object.values(data).every(
            value => value !== null &&
                     value !== undefined &&
                     value !== ""
        );
    }
}

module.exports = Validator;