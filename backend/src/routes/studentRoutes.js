import { Router } from 'express';
import { protect, authorize } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';
import { idParam, pagination } from '../validators/common.js';
import { validate } from '../middleware/validate.js';
import {
  listStudents, getStudent, createStudent, updateStudent, deleteStudent,
  convertAdmission, archiveStudent, restoreStudent,
  addDocument, deleteDocument, replaceDocument, uploadParentPhoto, downloadStudentDocument
} from '../controllers/studentController.js';

const r = Router();
r.use(protect, authorize('super_admin', 'admin', 'principal', 'office_staff'));

r.get('/', pagination, validate, listStudents);
r.get('/:id', idParam, validate, getStudent);

r.post('/', upload.single('photo'), createStudent);
r.put('/:id', idParam, validate, upload.single('photo'), updateStudent);
r.patch('/:id', idParam, validate, upload.single('photo'), updateStudent);
r.delete('/:id', authorize('super_admin', 'admin'), idParam, validate, deleteStudent);

r.post('/:id/archive', authorize('super_admin', 'admin', 'principal'), idParam, validate, archiveStudent);
r.post('/:id/restore', authorize('super_admin', 'admin', 'principal'), idParam, validate, restoreStudent);

r.post('/:id/documents', upload.single('document'), addDocument);
r.get('/:id/documents/:docId/download', downloadStudentDocument);\nr.delete('/:id/documents/:docId', authorize('super_admin', 'admin', 'principal'), deleteDocument);
r.put('/:id/documents/:docId', upload.single('document'), replaceDocument);

r.post('/:id/parent-photo/:parentType', upload.single('photo'), uploadParentPhoto);
r.post('/convert-admission/:admissionId', authorize('super_admin', 'admin', 'principal'), convertAdmission);

export default r;
