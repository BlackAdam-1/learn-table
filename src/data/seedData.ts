import type {
  AppDataState,
  CourseOffering,
  Department,
  Institution,
  Room,
  Semester,
  StudentGroup,
  Subject,
  Teacher,
} from '../types';
import { DEFAULT_SCHEDULER_CONFIG } from '../constants/schedule';

export const SEED_INSTITUTIONS: Institution[] = [
  {
    id: 'inst-rayong-tech',
    name: 'วิทยาลัยเทคนิคระยอง',
    subName: 'Rayong Technical College',
    signatories: [
      { role: 'หัวหน้าแผนกวิชา', name: 'นางสาวทัศนีย์ โชติภักดี' },
      { role: 'หัวหน้างานพัฒนาหลักสูตรฯ', name: 'นางสาวญาธิดา แสงรัตน์' },
      { role: 'รองผู้อำนวยการฝ่ายวิชาการ', name: 'นางรักชนก โคตรพันธ์' },
      { role: 'ผู้อำนวยการ', name: 'นายกิตติพงค์ อุตตมะเวทิน' },
    ],
  },
];

export const SEED_SEMESTERS: Semester[] = [
  { id: 'sem-1-2569', term: '1', year: '2569', isActive: false },
  { id: 'sem-2-2569', term: '2', year: '2569', isActive: true },
];

export const SEED_DEPARTMENTS: Department[] = [
  {
    id: 'dept-901',
    code: '901',
    name: 'เทคโนโลยีสารสนเทศและการสื่อสาร',
  },
];

export const SEED_TEACHERS: Teacher[] = [
  {
    id: 't-901001',
    code: '901001',
    shortNumber: 1,
    name: 'นางสาวทัศนีย์ โชติภักดี',
    degree: 'ศึกษาศาสตรบัณฑิต',
    position: 'หัวหน้าแผนกวิชาเทคโนโลยีสารสนเทศ',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901002',
    code: '901002',
    shortNumber: 2,
    name: 'นายปริญญา จำเนียรพล',
    degree: 'วิทยาศาสตรมหาบัณฑิต',
    position: 'หัวหน้างานศูนย์ดิจิทัลและสื่อสารองค์กร',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901003',
    code: '901003',
    shortNumber: 3,
    name: 'นายคมสรรค์ ภูทอง',
    degree: 'ครุศาสตรอุตสาหกรรมดุษฎีบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901004',
    code: '901004',
    shortNumber: 4,
    name: 'นางสาวปิติณัช พุกอ่อน',
    degree: 'วิทยาศาสตรมหาบัณฑิต',
    position: 'หัวหน้างานส่งเสริมธุรกิจและการเป็นผู้ประกอบการ',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901005',
    code: '901005',
    shortNumber: 5,
    name: 'นายสันติชัย มีชอบ',
    degree: 'วิทยาศาสตรบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901006',
    code: '901006',
    shortNumber: 6,
    name: 'นายจักรกฤษณ์ ทับทิมทอง',
    degree: 'วิทยาศาสตรบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901007',
    code: '901007',
    shortNumber: 7,
    name: 'นายภูบดี แผ่ตระกูล',
    degree: 'Bachelor of Education',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901008',
    code: '901008',
    shortNumber: 8,
    name: 'นางสาวสุภัค พุ่มจำปา',
    degree: 'ครุศาสตรอุตสาหกรรมบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901009',
    code: '901009',
    shortNumber: 10,
    name: 'นายชนาวีร์ พรเอนก',
    degree: 'ครุศาสตรอุตสาหกรรมบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
  {
    id: 't-901010',
    code: '901010',
    shortNumber: 9,
    name: 'นางสาวศิริอาภา ทองเพ็ง',
    degree: 'ครุศาสตรอุตสาหกรรมบัณฑิต',
    position: '',
    departmentId: 'dept-901',
    unavailableSlots: [],
    homeRoom: null,
  },
];

export const SEED_GROUPS: StudentGroup[] = [
  { id: 'g-672190101', code: '672190101', name: 'เทคโนโลยีสารสนเทศ 3/1', shortName: 'IT.3/1', level: 'ปวช.', yearLevel: 3, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-672190102', code: '672190102', name: 'เทคโนโลยีสารสนเทศ 3/2', shortName: 'IT.3/2', level: 'ปวช.', yearLevel: 3, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-672190103', code: '672190103', name: 'เทคโนโลยีสารสนเทศ 3/3', shortName: 'IT.3/3', level: 'ปวช.', yearLevel: 3, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-682190101', code: '682190101', name: 'เทคโนโลยีสารสนเทศและการสื่อสาร 2/1', shortName: 'IT.2/1', level: 'ปวช.', yearLevel: 2, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-682190102', code: '682190102', name: 'เทคโนโลยีสารสนเทศและการสื่อสาร 2/2', shortName: 'IT.2/2', level: 'ปวช.', yearLevel: 2, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-682190103', code: '682190103', name: 'เทคโนโลยีสารสนเทศและการสื่อสาร 2/3', shortName: 'IT.2/3', level: 'ปวช.', yearLevel: 2, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-692190101', code: '692190101', name: 'เทคโนโลยีสารสนเทศ 1/1', shortName: 'IT.1/1', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-692190102', code: '692190102', name: 'เทคโนโลยีสารสนเทศ 1/2', shortName: 'IT.1/2', level: 'ปวช.', yearLevel: 1, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-683190101', code: '683190101', name: 'เทคโนโลยีสารสนเทศ 2/1', shortName: 'สIT.2/1', level: 'ปวส.', yearLevel: 2, studentCount: 25, departmentId: 'dept-901' },
  { id: 'g-683190102', code: '683190102', name: 'เทคโนโลยีสารสนเทศ 2/2', shortName: 'สIT.2/2', level: 'ปวส.', yearLevel: 2, studentCount: 36, departmentId: 'dept-901' },
  { id: 'g-693190101', code: '693190101', name: 'เทคโนโลยีสารสนเทศ 1/1', shortName: 'สIT.1/1', level: 'ปวส.', yearLevel: 1, studentCount: 17, departmentId: 'dept-901' },
  { id: 'g-693190102', code: '693190102', name: 'เทคโนโลยีสารสนเทศ 1/2', shortName: 'สIT.1/2', level: 'ปวส.', yearLevel: 1, studentCount: 29, departmentId: 'dept-901' },
];

export const SEED_ROOMS: Room[] = [
  { id: 'r-it1', code: 'IT1', name: 'ห้องปฏิบัติการคอมพิวเตอร์ IT1', type: 'lab', capacity: 45, departmentId: 'dept-901' },
  { id: 'r-it2', code: 'IT2', name: 'ห้องปฏิบัติการคอมพิวเตอร์ IT2', type: 'lab', capacity: 45, departmentId: 'dept-901' },
  { id: 'r-it3', code: 'IT3', name: 'ห้องปฏิบัติการเครือข่าย IT3', type: 'lab', capacity: 45, departmentId: 'dept-901' },
  { id: 'r-it4', code: 'IT4', name: 'ห้องปฏิบัติการซอฟต์แวร์ IT4', type: 'lab', capacity: 45, departmentId: 'dept-901' },
  { id: 'r-it5', code: 'IT5', name: 'ห้องปฏิบัติการคอมพิวเตอร์ IT5', type: 'lab', capacity: 45, departmentId: 'dept-901' },
  { id: 'r-lec1', code: 'IT-LEC1', name: 'ห้องเรียนทฤษฎี IT-LEC1', type: 'theory', capacity: 60, departmentId: 'dept-901' },
  { id: 'r-lec2', code: 'IT-LEC2', name: 'ห้องเรียนทฤษฎี IT-LEC2', type: 'theory', capacity: 60, departmentId: 'dept-901' },
  { id: 'r-workplace', code: 'สถานประกอบการ', name: 'เรียนในสถานประกอบการ', type: 'workplace', capacity: 60, departmentId: 'dept-901' },
];

export const SEED_SUBJECTS: Subject[] = [
  // ปวช. 1
  { id: 's-20001-1004', code: '20001-1004', name: 'กฎหมายแรงงาน', theory: 1, practice: 0, credit: 1, hours: 1, category: 'normal', preferredRoomType: 'theory', departmentId: 'dept-901' },
  { id: 's-21900-1001', code: '21900-1001', name: 'การเขียนโปรแกรมคอมพิวเตอร์', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21900-1004', code: '21900-1004', name: 'หลักการวิเคราะห์และออกแบบระบบเชิงวัตถุ', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2008', code: '21901-2008', name: 'การออกแบบส่วนติดต่อผู้ใช้', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2001', code: '21901-2001', name: 'ภาษาสอบถามข้อมูลเชิงโครงสร้างเบื้องต้น', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2004', code: '21901-2004', name: 'การซ่อมและบำรุงรักษาคอมพิวเตอร์', theory: 1, practice: 3, credit: 2, hours: 4, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2010', code: '21901-2010', name: 'การสร้างภาพเคลื่อนไหวเบื้องต้น', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21910-2005', code: '21910-2005', name: 'โปรแกรมตารางคำนวณ', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  // ปวช. 2
  { id: 's-20001-1001', code: '20001-1001', name: 'สุขภาพความปลอดภัยและสิ่งแวดล้อม', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'theory', departmentId: 'dept-901' },
  { id: 's-20001-1002', code: '20001-1002', name: 'การพัฒนาอย่างยั่งยืน', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'theory', departmentId: 'dept-901' },
  { id: 's-20001-1003', code: '20001-1003', name: 'ธุรกิจเบื้องต้น', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'theory', departmentId: 'dept-901' },
  { id: 's-21901-2007', code: '21901-2007', name: 'เทคโนโลยีระบบสมองกลฝังตัวและไอโอที', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2015', code: '21901-2015', name: 'การติดตั้งระบบเครือข่ายคอมพิวเตอร์เบื้องต้น', theory: 1, practice: 3, credit: 2, hours: 4, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2017', code: '21901-2017', name: 'เทคโนโลยีการนำเข้าข้อมูลเข้าสู่ระบบคอมพิวเตอร์', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21910-2021', code: '21910-2021', name: 'สื่อโมชันกราฟิก', theory: 2, practice: 2, credit: 3, hours: 4, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  // ปวช. 3
  { id: 's-21901-2019', code: '21901-2019', name: 'ปฏิบัติงานซ่อมและบำรุงรักษาคอมพิวเตอร์', theory: 0, practice: 6, credit: 2, hours: 2, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2020', code: '21901-2020', name: 'ปฏิบัติงานบริการคอมพิวเตอร์และเทคโนโลยีสารสนเทศ', theory: 0, practice: 6, credit: 2, hours: 2, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2009', code: '21901-2009', name: 'การสร้างเกมคอมพิวเตอร์', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2011', code: '21901-2011', name: 'การพัฒนาแอปพลิเคชันบนอุปกรณ์เคลื่อนที่', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2012', code: '21901-2012', name: 'การพัฒนาระบบร่วมกันด้วยแพลตฟอร์ม', theory: 1, practice: 2, credit: 2, hours: 3, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2021', code: '21901-2021', name: 'โครงงานด้านเทคโนโลยีสารสนเทศ', theory: 0, practice: 12, credit: 4, hours: 4, category: 'project', preferredRoomType: 'lab', departmentId: 'dept-901' },
  // ปวส. 1
  { id: 's-31901-2002', code: '31901-2002', name: 'ระบบปฏิบัติการเครื่องแม่ข่าย', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-21901-2005', code: '21901-2005', name: 'การพัฒนาซอฟต์แวร์ด้วยเทคโนโลยี Back-End', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2006', code: '31901-2006', name: 'การพัฒนาซอฟต์แวร์เชิงวัตถุ', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2011', code: '31901-2011', name: 'การจัดการระบบเครือข่าย', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2013', code: '31901-2013', name: 'การพัฒนาไฮบริดแอพพลิเคชั่น', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2008', code: '31901-2008', name: 'การพัฒนาซอฟต์แวร์รูปแบบเดฟออฟส์ (DevOps)', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31906-2014', code: '31906-2014', name: 'การสร้างสรรค์งานศิลปะด้วยเจเนอเรทีฟเอไอ', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31900-0003', code: '31900-0003', name: 'ระบบฐานข้อมูลและการประยุกต์', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31900-0004', code: '31900-0004', name: 'ระบบเครือข่ายคอมพิวเตอร์', theory: 1, practice: 4, credit: 3, hours: 5, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  // ปวส. 2
  { id: 's-31900-1003', code: '31900-1003', name: 'การสร้างสื่อดิจิทัล', theory: 1, practice: 4, credit: 3, hours: 2, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2003', code: '31901-2003', name: 'การวิเคราะห์และออกแบบระบบเชิงวัตถุ', theory: 1, practice: 4, credit: 3, hours: 2, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2012', code: '31901-2012', name: 'การวิเคราะห์และนำเสนอข้อมูล', theory: 1, practice: 4, credit: 3, hours: 2, category: 'normal', preferredRoomType: 'lab', departmentId: 'dept-901' },
  { id: 's-31901-2017', code: '31901-2017', name: 'โครงงานด้านเทคโนโลยีสารสนเทศ 2', theory: 0, practice: 6, credit: 2, hours: 2, category: 'project', preferredRoomType: 'lab', departmentId: 'dept-901' },
];

export const SEED_OFFERINGS: CourseOffering[] = [
  // ปวช. 1 (เรียนรวม 1/1 + 1/2)
  { id: 'off-1', semesterId: 'sem-2-2569', subjectId: 's-20001-1004', teacherId: 't-901001', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 1 },
  { id: 'off-2', semesterId: 'sem-2-2569', subjectId: 's-21900-1001', teacherId: 't-901006', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-3', semesterId: 'sem-2-2569', subjectId: 's-21900-1004', teacherId: 't-901008', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-4', semesterId: 'sem-2-2569', subjectId: 's-21901-2008', teacherId: 't-901008', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-5', semesterId: 'sem-2-2569', subjectId: 's-21901-2001', teacherId: 't-901004', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-6', semesterId: 'sem-2-2569', subjectId: 's-21901-2004', teacherId: 't-901006', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 4 },
  { id: 'off-7', semesterId: 'sem-2-2569', subjectId: 's-21901-2010', teacherId: 't-901007', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-8', semesterId: 'sem-2-2569', subjectId: 's-21910-2005', teacherId: 't-901004', groupIds: ['g-692190101', 'g-692190102'], roomId: '', hoursPerWeek: 3 },

  // ปวช. 2 (เรียนรวม 2/1 + 2/2)
  { id: 'off-9', semesterId: 'sem-2-2569', subjectId: 's-20001-1001', teacherId: 't-901006', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-10', semesterId: 'sem-2-2569', subjectId: 's-20001-1002', teacherId: 't-901001', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-11', semesterId: 'sem-2-2569', subjectId: 's-20001-1003', teacherId: 't-901004', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-12', semesterId: 'sem-2-2569', subjectId: 's-21901-2001', teacherId: 't-901004', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-13', semesterId: 'sem-2-2569', subjectId: 's-21901-2007', teacherId: 't-901009', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-14', semesterId: 'sem-2-2569', subjectId: 's-21901-2015', teacherId: 't-901006', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 4 },
  { id: 'off-15', semesterId: 'sem-2-2569', subjectId: 's-21901-2017', teacherId: 't-901001', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-16', semesterId: 'sem-2-2569', subjectId: 's-21910-2021', teacherId: 't-901001', groupIds: ['g-682190101', 'g-682190102'], roomId: '', hoursPerWeek: 4 },

  // ปวช. 3 (เรียนรวม 3/1 + 3/2)
  { id: 'off-17', semesterId: 'sem-2-2569', subjectId: 's-21901-2019', teacherId: 't-901001', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 2 },
  { id: 'off-18', semesterId: 'sem-2-2569', subjectId: 's-21901-2020', teacherId: 't-901007', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 2 },
  { id: 'off-19', semesterId: 'sem-2-2569', subjectId: 's-20001-1004', teacherId: 't-901001', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 1 },
  { id: 'off-20', semesterId: 'sem-2-2569', subjectId: 's-21901-2009', teacherId: 't-901008', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-21', semesterId: 'sem-2-2569', subjectId: 's-21901-2011', teacherId: 't-901009', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-22', semesterId: 'sem-2-2569', subjectId: 's-21901-2012', teacherId: 't-901009', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 3 },
  { id: 'off-23', semesterId: 'sem-2-2569', subjectId: 's-21901-2021', teacherId: 't-901001', groupIds: ['g-672190101', 'g-672190102'], roomId: '', hoursPerWeek: 4 },

  // ปวส. 1 (เรียนแยก 1/1 และ 1/2)
  { id: 'off-24a', semesterId: 'sem-2-2569', subjectId: 's-31901-2002', teacherId: 't-901005', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-24b', semesterId: 'sem-2-2569', subjectId: 's-31901-2002', teacherId: 't-901005', groupIds: ['g-693190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-25a', semesterId: 'sem-2-2569', subjectId: 's-21901-2005', teacherId: 't-901002', groupIds: ['g-693190101'], roomId: 'r-it4', hoursPerWeek: 5 },
  { id: 'off-25b', semesterId: 'sem-2-2569', subjectId: 's-21901-2005', teacherId: 't-901002', groupIds: ['g-693190102'], roomId: 'r-it5', hoursPerWeek: 5 },
  { id: 'off-26a', semesterId: 'sem-2-2569', subjectId: 's-31901-2006', teacherId: 't-901003', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-26b', semesterId: 'sem-2-2569', subjectId: 's-31901-2006', teacherId: 't-901003', groupIds: ['g-693190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-27a', semesterId: 'sem-2-2569', subjectId: 's-31901-2011', teacherId: 't-901003', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-27b', semesterId: 'sem-2-2569', subjectId: 's-31901-2011', teacherId: 't-901003', groupIds: ['g-693190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-28a', semesterId: 'sem-2-2569', subjectId: 's-31901-2013', teacherId: 't-901005', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-28b', semesterId: 'sem-2-2569', subjectId: 's-31901-2013', teacherId: 't-901005', groupIds: ['g-693190102'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-29a', semesterId: 'sem-2-2569', subjectId: 's-31901-2008', teacherId: 't-901002', groupIds: ['g-693190101'], roomId: 'r-it4', hoursPerWeek: 5 },
  { id: 'off-29b', semesterId: 'sem-2-2569', subjectId: 's-31901-2008', teacherId: 't-901002', groupIds: ['g-693190102'], roomId: 'r-it5', hoursPerWeek: 5 },
  { id: 'off-30a', semesterId: 'sem-2-2569', subjectId: 's-31906-2014', teacherId: 't-901002', groupIds: ['g-693190101'], roomId: 'r-it4', hoursPerWeek: 5 },
  { id: 'off-30b', semesterId: 'sem-2-2569', subjectId: 's-31906-2014', teacherId: 't-901002', groupIds: ['g-693190102'], roomId: 'r-it5', hoursPerWeek: 5 },
  { id: 'off-31', semesterId: 'sem-2-2569', subjectId: 's-31900-0003', teacherId: 't-901003', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },
  { id: 'off-32', semesterId: 'sem-2-2569', subjectId: 's-31900-0004', teacherId: 't-901005', groupIds: ['g-693190101'], roomId: '', hoursPerWeek: 5 },

  // ปวส. 2 (เรียนแยก 2/1 และ 2/2)
  { id: 'off-33a', semesterId: 'sem-2-2569', subjectId: 's-31900-1003', teacherId: 't-901005', groupIds: ['g-683190101'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-33b', semesterId: 'sem-2-2569', subjectId: 's-31900-1003', teacherId: 't-901005', groupIds: ['g-683190102'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-34a', semesterId: 'sem-2-2569', subjectId: 's-31901-2003', teacherId: 't-901003', groupIds: ['g-683190101'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-34b', semesterId: 'sem-2-2569', subjectId: 's-31901-2003', teacherId: 't-901003', groupIds: ['g-683190102'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-35a', semesterId: 'sem-2-2569', subjectId: 's-31901-2008', teacherId: 't-901002', groupIds: ['g-683190101'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-35b', semesterId: 'sem-2-2569', subjectId: 's-31901-2008', teacherId: 't-901002', groupIds: ['g-683190102'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-36a', semesterId: 'sem-2-2569', subjectId: 's-31901-2012', teacherId: 't-901005', groupIds: ['g-683190101'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-36b', semesterId: 'sem-2-2569', subjectId: 's-31901-2012', teacherId: 't-901005', groupIds: ['g-683190102'], roomId: 'r-workplace', hoursPerWeek: 2 },
  { id: 'off-37a', semesterId: 'sem-2-2569', subjectId: 's-31901-2017', teacherId: 't-901003', groupIds: ['g-683190101'], roomId: '', hoursPerWeek: 2 },
  { id: 'off-37b', semesterId: 'sem-2-2569', subjectId: 's-31901-2017', teacherId: 't-901005', groupIds: ['g-683190102'], roomId: '', hoursPerWeek: 2 },
];

export function createSeedState(): AppDataState {
  return {
    institutions: structuredClone(SEED_INSTITUTIONS),
    semesters: structuredClone(SEED_SEMESTERS),
    departments: structuredClone(SEED_DEPARTMENTS),
    teachers: structuredClone(SEED_TEACHERS),
    studentGroups: structuredClone(SEED_GROUPS),
    rooms: structuredClone(SEED_ROOMS),
    subjects: structuredClone(SEED_SUBJECTS),
    offerings: structuredClone(SEED_OFFERINGS),
    timetables: [],
    schedulerConfig: { ...DEFAULT_SCHEDULER_CONFIG },
  };
}
