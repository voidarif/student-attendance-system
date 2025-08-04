
const StudentAttendacne = require('../models/StudentAttendance');
const AdminAttendance = require('../models/AdminAttendance');
const error = require('../utils/error');
const {addMinutes, isAfter} = require('date-fns');


const getAttendance = async (req, res, next) => { 
    const {id} = req.params;

    try {
        /**
         * - Step 1 - Find admin attendance by id
         * - step 2 - Check if it is running or not
         * - step 3 - check already registerd or not
         * - step 4 - Register entry
         */

        const adminAttendance = await AdminAttendance.findById(id);

        if(!adminAttendance){
            throw error('Invalid Attendance ID', 400);
        }

        if(adminAttendance.status == 'COMPLETED'){
            throw error('Attendance Already Completed', 400);
        }

        let attendance = await StudentAttendacne.findOne({
            adminAttendance: id,
            user: req.user._id,
        });

        if(attendance){
            throw error('Already Register', 400);
        }

         attendance = new StudentAttendacne({
            user: req.user._id,
            adminAttendance: id
        });

        await attendance.save();

        return res.status(201).json(attendance);
        
    } catch (e) {
       next(e); 
    }
};
const getAttendanceStatus = async (req, res, next) => {
    try {
        const running = await AdminAttendance.findOne({status: 'RUNNING'});

        if(!running){
           throw error('Not running', 400);
        }

        const started = addMinutes(new Date(running.createdAt), running.timeLimit);

        if(isAfter(new Date(), started)){
            running.status = 'COMPLETED';
            await running.save();
        };

        return res.status(200).json(running);
        
    } catch (e) {
        
    }
 };


module.exports = {
    getAttendance,
    getAttendanceStatus
}