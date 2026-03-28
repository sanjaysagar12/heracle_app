// ─── Shared Types ─────────────────────────────────────────────────────────────

export type ClientStatus = "On Track" | "At Risk" | "Excellent";

export interface Exercise {
  id: number;
  name: string;
  sets: number;
  reps: string;
  weight: string;
  rest: string;
  notes?: string;
}

export interface Session {
  id: number;
  name: string;
  type: string; // e.g. "Push", "Pull", "Legs", "Rest", "Upper", "Lower"
  exercises: Exercise[];
}

export type SplitDayType = "Push" | "Pull" | "Legs" | "Upper" | "Lower" | "Rest" | "Cardio" | "Core";

export interface SplitDay {
  day: number; // 1=Mon … 7=Sun
  dayName: string;
  sessionId: number | null;
  type: SplitDayType;
}

export interface Split {
  id: number;
  name: string;
  loop: boolean;
  days: SplitDay[];
}

export interface WorkoutLogSet {
  set: number;
  reps: number;
  weight: string;
  completed: boolean;
}

export interface WorkoutLogExercise {
  name: string;
  sets: WorkoutLogSet[];
}

export interface WorkoutLog {
  id: number;
  date: string;
  sessionName: string;
  duration: string;
  exercises: WorkoutLogExercise[];
  trainerReview?: string;
  rating?: number;
}

export interface DietEntry {
  time: string;
  meal: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DietLog {
  id: number;
  date: string;
  entries: DietEntry[];
  totalCalories: number;
  targetCalories: number;
  water: number; // litres
}

export interface ProgressPoint {
  date: string;
  weight: number;
  bodyFat: number;
}

export interface Client {
  id: number;
  name: string;
  avatar: string;
  goal: string;
  progress: number;
  sessions: number;
  streak: number;
  status: ClientStatus;
  lastSeen: string;
  change: number;
  // detail fields
  age: number;
  height: string;
  weight: string;
  email: string;
  phone: string;
  joinDate: string;
  targetWeight: string;
  sessions_list: Session[];
  split: Split;
  workoutLogs: WorkoutLog[];
  dietLogs: DietLog[];
  progress_history: ProgressPoint[];
}

// ─── Sessions Library ─────────────────────────────────────────────────────────

const pushSession: Session = {
  id: 1,
  name: "Push Day A",
  type: "Push",
  exercises: [
    { id: 1, name: "Bench Press",        sets: 4, reps: "8–10", weight: "80 kg",  rest: "90s" },
    { id: 2, name: "Incline DB Press",   sets: 3, reps: "10–12", weight: "28 kg", rest: "75s" },
    { id: 3, name: "Overhead Press",     sets: 3, reps: "8",     weight: "55 kg", rest: "90s" },
    { id: 4, name: "Lateral Raises",     sets: 3, reps: "15",    weight: "10 kg", rest: "60s" },
    { id: 5, name: "Tricep Pushdown",    sets: 3, reps: "12–15", weight: "25 kg", rest: "60s" },
  ],
};

const pullSession: Session = {
  id: 2,
  name: "Pull Day A",
  type: "Pull",
  exercises: [
    { id: 1, name: "Deadlift",           sets: 4, reps: "5",     weight: "120 kg", rest: "120s" },
    { id: 2, name: "Barbell Row",        sets: 3, reps: "8–10",  weight: "75 kg",  rest: "90s"  },
    { id: 3, name: "Pull-ups",           sets: 3, reps: "Max",   weight: "BW",     rest: "90s"  },
    { id: 4, name: "Face Pulls",         sets: 3, reps: "15",    weight: "20 kg",  rest: "60s"  },
    { id: 5, name: "Hammer Curls",       sets: 3, reps: "12",    weight: "18 kg",  rest: "60s"  },
  ],
};

const legsSession: Session = {
  id: 3,
  name: "Legs Day A",
  type: "Legs",
  exercises: [
    { id: 1, name: "Squat",             sets: 4, reps: "6–8",   weight: "100 kg", rest: "120s" },
    { id: 2, name: "Romanian Deadlift", sets: 3, reps: "10",    weight: "80 kg",  rest: "90s"  },
    { id: 3, name: "Leg Press",         sets: 3, reps: "12",    weight: "150 kg", rest: "90s"  },
    { id: 4, name: "Leg Curl",          sets: 3, reps: "15",    weight: "45 kg",  rest: "60s"  },
    { id: 5, name: "Calf Raises",       sets: 4, reps: "20",    weight: "70 kg",  rest: "45s"  },
  ],
};

const restSession: Session = {
  id: 4,
  name: "Rest Day",
  type: "Rest",
  exercises: [],
};

const upperSession: Session = {
  id: 5,
  name: "Upper Body",
  type: "Upper",
  exercises: [
    { id: 1, name: "Bench Press",        sets: 4, reps: "8",     weight: "75 kg", rest: "90s" },
    { id: 2, name: "Pull-ups",           sets: 3, reps: "10",    weight: "BW",    rest: "75s" },
    { id: 3, name: "Overhead Press",     sets: 3, reps: "10",    weight: "50 kg", rest: "75s" },
    { id: 4, name: "Seated Cable Row",   sets: 3, reps: "12",    weight: "55 kg", rest: "60s" },
  ],
};

const cardioSession: Session = {
  id: 6,
  name: "Cardio",
  type: "Cardio",
  exercises: [
    { id: 1, name: "Treadmill Run",      sets: 1, reps: "30 min", weight: "—",   rest: "—"   },
    { id: 2, name: "Jump Rope",          sets: 5, reps: "3 min",  weight: "—",   rest: "90s" },
  ],
};

// ─── Client Dataset ──────────────────────────────────────────────────────────

export const clients: Client[] = [
  {
    id: 1,
    name: "Arjun Mehta",
    avatar: "AM",
    goal: "Fat Loss",
    progress: 92,
    sessions: 18,
    streak: 14,
    status: "Excellent",
    lastSeen: "Today",
    change: +6.2,
    age: 28,
    height: "5'11\"",
    weight: "82 kg",
    email: "arjun@example.com",
    phone: "+91 98765 43210",
    joinDate: "Jan 15, 2026",
    targetWeight: "75 kg",
    sessions_list: [pushSession, pullSession, legsSession, restSession, cardioSession],
    split: {
      id: 1,
      name: "PPL Split",
      loop: true,
      days: [
        { day: 1, dayName: "Mon", sessionId: 1, type: "Push" },
        { day: 2, dayName: "Tue", sessionId: 2, type: "Pull" },
        { day: 3, dayName: "Wed", sessionId: 3, type: "Legs" },
        { day: 4, dayName: "Thu", sessionId: 4, type: "Rest" },
        { day: 5, dayName: "Fri", sessionId: 1, type: "Push" },
        { day: 6, dayName: "Sat", sessionId: 2, type: "Pull" },
        { day: 7, dayName: "Sun", sessionId: 3, type: "Legs" },
      ],
    },
    workoutLogs: [
      {
        id: 1, date: "2026-03-27", sessionName: "Push Day A", duration: "52 min",
        exercises: [
          { name: "Bench Press",      sets: [{ set:1, reps:10, weight:"80 kg", completed:true },{ set:2, reps:9, weight:"80 kg", completed:true },{ set:3, reps:8, weight:"80 kg", completed:true },{ set:4, reps:8, weight:"80 kg", completed:true }] },
          { name: "Incline DB Press", sets: [{ set:1, reps:12, weight:"28 kg", completed:true },{ set:2, reps:11, weight:"28 kg", completed:true },{ set:3, reps:10, weight:"28 kg", completed:true }] },
          { name: "Overhead Press",   sets: [{ set:1, reps:8, weight:"55 kg", completed:true },{ set:2, reps:8, weight:"55 kg", completed:true },{ set:3, reps:7, weight:"55 kg", completed:false }] },
        ],
        trainerReview: "Great form on bench today! Increase weight by 2.5 kg next session. Watch elbow flare on OHP.",
        rating: 5,
      },
      {
        id: 2, date: "2026-03-25", sessionName: "Pull Day A", duration: "48 min",
        exercises: [
          { name: "Deadlift",   sets: [{ set:1, reps:5, weight:"120 kg", completed:true },{ set:2, reps:5, weight:"120 kg", completed:true },{ set:3, reps:5, weight:"120 kg", completed:true },{ set:4, reps:4, weight:"120 kg", completed:true }] },
          { name: "Barbell Row", sets: [{ set:1, reps:10, weight:"75 kg", completed:true },{ set:2, reps:9, weight:"75 kg", completed:true },{ set:3, reps:9, weight:"75 kg", completed:true }] },
        ],
        rating: 4,
      },
    ],
    dietLogs: [
      {
        id: 1, date: "2026-03-28", totalCalories: 2180, targetCalories: 2200, water: 3.2,
        entries: [
          { time: "08:00", meal: "Oats + Whey Protein",     calories: 420, protein: 38, carbs: 55, fat: 6  },
          { time: "11:00", meal: "Banana + Almonds",         calories: 260, protein: 6,  carbs: 32, fat: 12 },
          { time: "13:30", meal: "Chicken Rice Bowl",        calories: 620, protein: 52, carbs: 68, fat: 14 },
          { time: "16:00", meal: "Greek Yogurt + Berries",   calories: 180, protein: 15, carbs: 22, fat: 2  },
          { time: "19:00", meal: "Grilled Salmon + Broccoli",calories: 480, protein: 44, carbs: 20, fat: 22 },
          { time: "21:00", meal: "Casein Shake",             calories: 220, protein: 28, carbs: 12, fat: 3  },
        ],
      },
    ],
    progress_history: [
      { date: "Jan 15", weight: 89, bodyFat: 22 },
      { date: "Feb 01", weight: 87, bodyFat: 21 },
      { date: "Feb 15", weight: 85.5, bodyFat: 20 },
      { date: "Mar 01", weight: 84, bodyFat: 19.5 },
      { date: "Mar 15", weight: 82.5, bodyFat: 18 },
      { date: "Mar 28", weight: 82, bodyFat: 17.5 },
    ],
  },
  {
    id: 2,
    name: "Priya Sharma",
    avatar: "PS",
    goal: "Muscle Gain",
    progress: 84,
    sessions: 15,
    streak: 9,
    status: "On Track",
    lastSeen: "Yesterday",
    change: +3.8,
    age: 25,
    height: "5'5\"",
    weight: "58 kg",
    email: "priya@example.com",
    phone: "+91 87654 32109",
    joinDate: "Feb 02, 2026",
    targetWeight: "63 kg",
    sessions_list: [upperSession, restSession, legsSession, cardioSession],
    split: {
      id: 2,
      name: "Upper/Lower Split",
      loop: true,
      days: [
        { day: 1, dayName: "Mon", sessionId: 5, type: "Upper" },
        { day: 2, dayName: "Tue", sessionId: 3, type: "Legs"  },
        { day: 3, dayName: "Wed", sessionId: 4, type: "Rest"  },
        { day: 4, dayName: "Thu", sessionId: 5, type: "Upper" },
        { day: 5, dayName: "Fri", sessionId: 3, type: "Legs"  },
        { day: 6, dayName: "Sat", sessionId: 6, type: "Cardio"},
        { day: 7, dayName: "Sun", sessionId: 4, type: "Rest"  },
      ],
    },
    workoutLogs: [
      {
        id: 1, date: "2026-03-27", sessionName: "Upper Body", duration: "45 min",
        exercises: [
          { name: "Bench Press", sets: [{ set:1, reps:8, weight:"50 kg", completed:true },{ set:2, reps:8, weight:"50 kg", completed:true }] },
          { name: "Pull-ups",    sets: [{ set:1, reps:6, weight:"BW", completed:true },{ set:2, reps:5, weight:"BW", completed:true }] },
        ],
        rating: 4,
      },
    ],
    dietLogs: [
      {
        id: 1, date: "2026-03-28", totalCalories: 1980, targetCalories: 2000, water: 2.8,
        entries: [
          { time: "07:30", meal: "Eggs + Toast",            calories: 380, protein: 28, carbs: 42, fat: 12 },
          { time: "12:00", meal: "Paneer Rice Bowl",        calories: 540, protein: 32, carbs: 62, fat: 16 },
          { time: "15:30", meal: "Protein Bar",            calories: 220, protein: 20, carbs: 24, fat: 8  },
          { time: "19:30", meal: "Dal + Roti + Salad",     calories: 480, protein: 22, carbs: 65, fat: 8  },
          { time: "21:00", meal: "Milk + Nuts",            calories: 360, protein: 14, carbs: 22, fat: 22 },
        ],
      },
    ],
    progress_history: [
      { date: "Feb 02", weight: 55, bodyFat: 23 },
      { date: "Feb 15", weight: 56, bodyFat: 22.5 },
      { date: "Mar 01", weight: 57, bodyFat: 22 },
      { date: "Mar 15", weight: 57.5, bodyFat: 21.5 },
      { date: "Mar 28", weight: 58, bodyFat: 21 },
    ],
  },
  {
    id: 3, name: "Rohan Kapoor", avatar: "RK", goal: "Endurance", progress: 78, sessions: 12, streak: 7, status: "On Track", lastSeen: "2 days ago", change: +2.1,
    age: 32, height: "5'9\"", weight: "76 kg", email: "rohan@example.com", phone: "+91 76543 21098", joinDate: "Feb 10, 2026", targetWeight: "73 kg",
    sessions_list: [cardioSession, restSession], split: { id: 3, name: "Cardio Plan", loop: false, days: [
      { day:1, dayName:"Mon", sessionId:6, type:"Cardio" },{ day:2, dayName:"Tue", sessionId:4, type:"Rest" },{ day:3, dayName:"Wed", sessionId:6, type:"Cardio" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:6, type:"Cardio" },{ day:6, dayName:"Sat", sessionId:6, type:"Cardio" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-26", sessionName:"Cardio", duration:"38 min", exercises:[{ name:"Treadmill Run", sets:[{set:1,reps:1,weight:"—",completed:true}] }], rating:3 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:2100, targetCalories:2300, water:2.5, entries:[{ time:"08:00", meal:"Oats + Milk", calories:350, protein:18, carbs:60, fat:8 },{ time:"13:00", meal:"Rice + Chicken Curry", calories:620, protein:46, carbs:72, fat:15 },{ time:"19:00", meal:"Roti + Sabzi", calories:480, protein:16, carbs:72, fat:10 },{ time:"21:00", meal:"Protein Shake", calories:200, protein:25, carbs:10, fat:3 }] }],
    progress_history: [{ date:"Feb 10", weight:79, bodyFat:20 },{ date:"Mar 01", weight:77.5, bodyFat:19 },{ date:"Mar 28", weight:76, bodyFat:18 }],
  },
  {
    id: 4, name: "Sneha Pillai", avatar: "SP", goal: "Weight Loss", progress: 61, sessions: 8, streak: 3, status: "At Risk", lastSeen: "4 days ago", change: -1.4,
    age: 30, height: "5'4\"", weight: "72 kg", email: "sneha@example.com", phone: "+91 65432 10987", joinDate: "Feb 20, 2026", targetWeight: "62 kg",
    sessions_list: [cardioSession, restSession], split: { id: 4, name: "Fat Loss Plan", loop: false, days: [
      { day:1, dayName:"Mon", sessionId:6, type:"Cardio" },{ day:2, dayName:"Tue", sessionId:4, type:"Rest" },{ day:3, dayName:"Wed", sessionId:6, type:"Cardio" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:6, type:"Cardio" },{ day:6, dayName:"Sat", sessionId:4, type:"Rest" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-24", sessionName:"Cardio", duration:"25 min", exercises:[{ name:"Treadmill Walk", sets:[{set:1,reps:1,weight:"—",completed:true}] }], rating:2 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:1650, targetCalories:1700, water:2.0, entries:[{ time:"08:30", meal:"Idli + Sambar", calories:380, protein:14, carbs:72, fat:5 },{ time:"13:00", meal:"Salad + Grilled Chicken", calories:480, protein:40, carbs:22, fat:12 },{ time:"19:00", meal:"Dal + Rice (small)", calories:420, protein:18, carbs:65, fat:6 },{ time:"21:00", meal:"Warm Milk", calories:120, protein:6, carbs:10, fat:5 }] }],
    progress_history: [{ date:"Feb 20", weight:74, bodyFat:32 },{ date:"Mar 10", weight:73, bodyFat:31 },{ date:"Mar 28", weight:72, bodyFat:30.5 }],
  },
  {
    id: 5, name: "Vikram Nair", avatar: "VN", goal: "Strength", progress: 55, sessions: 6, streak: 1, status: "At Risk", lastSeen: "5 days ago", change: -3.7,
    age: 27, height: "6'0\"", weight: "88 kg", email: "vikram@example.com", phone: "+91 54321 09876", joinDate: "Mar 01, 2026", targetWeight: "90 kg",
    sessions_list: [pushSession, pullSession, legsSession, restSession], split: { id: 5, name: "Strength PLR", loop: false, days: [
      { day:1, dayName:"Mon", sessionId:1, type:"Push" },{ day:2, dayName:"Tue", sessionId:4, type:"Rest" },{ day:3, dayName:"Wed", sessionId:2, type:"Pull" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:3, type:"Legs" },{ day:6, dayName:"Sat", sessionId:4, type:"Rest" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-23", sessionName:"Push Day A", duration:"60 min", exercises:[{ name:"Bench Press", sets:[{set:1,reps:6,weight:"100 kg",completed:true},{set:2,reps:5,weight:"100 kg",completed:false}] }], rating:3 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:2800, targetCalories:3000, water:3.5, entries:[{ time:"07:00", meal:"Eggs + Toast + OJ", calories:520, protein:36, carbs:52, fat:18 },{ time:"12:00", meal:"Chicken Breast + Rice + Veggies", calories:780, protein:65, carbs:80, fat:14 },{ time:"17:00", meal:"Mass Gainer Shake", calories:600, protein:40, carbs:90, fat:8 },{ time:"20:00", meal:"Steak + Sweet Potato", calories:720, protein:58, carbs:60, fat:22 }] }],
    progress_history: [{ date:"Mar 01", weight:86, bodyFat:16 },{ date:"Mar 15", weight:87, bodyFat:16 },{ date:"Mar 28", weight:88, bodyFat:16.5 }],
  },
  {
    id: 6, name: "Kavya Reddy", avatar: "KR", goal: "Flexibility", progress: 48, sessions: 4, streak: 0, status: "At Risk", lastSeen: "1 week ago", change: -5.9,
    age: 26, height: "5'3\"", weight: "56 kg", email: "kavya@example.com", phone: "+91 43210 98765", joinDate: "Mar 05, 2026", targetWeight: "55 kg",
    sessions_list: [restSession, cardioSession], split: { id: 6, name: "Active Recovery", loop: false, days: [
      { day:1, dayName:"Mon", sessionId:6, type:"Cardio" },{ day:2, dayName:"Tue", sessionId:4, type:"Rest" },{ day:3, dayName:"Wed", sessionId:6, type:"Cardio" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:6, type:"Cardio" },{ day:6, dayName:"Sat", sessionId:4, type:"Rest" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-21", sessionName:"Cardio", duration:"20 min", exercises:[], rating:2 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:1400, targetCalories:1600, water:1.5, entries:[{ time:"09:00", meal:"Smoothie Bowl", calories:380, protein:12, carbs:68, fat:8 },{ time:"13:00", meal:"Veg Sandwich", calories:380, protein:14, carbs:52, fat:12 },{ time:"19:00", meal:"Dal + Chapati", calories:420, protein:16, carbs:65, fat:8 }] }],
    progress_history: [{ date:"Mar 05", weight:57, bodyFat:26 },{ date:"Mar 28", weight:56, bodyFat:25.5 }],
  },
  {
    id: 7, name: "Aditya Kumar", avatar: "AK", goal: "Fat Loss", progress: 88, sessions: 16, streak: 11, status: "Excellent", lastSeen: "Today", change: +4.5,
    age: 24, height: "5'10\"", weight: "78 kg", email: "aditya@example.com", phone: "+91 32109 87654", joinDate: "Jan 20, 2026", targetWeight: "72 kg",
    sessions_list: [pushSession, pullSession, legsSession, restSession], split: { id: 7, name: "PPL Split", loop: true, days: [
      { day:1, dayName:"Mon", sessionId:1, type:"Push" },{ day:2, dayName:"Tue", sessionId:2, type:"Pull" },{ day:3, dayName:"Wed", sessionId:3, type:"Legs" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:1, type:"Push" },{ day:6, dayName:"Sat", sessionId:2, type:"Pull" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-27", sessionName:"Push Day A", duration:"55 min", exercises:[{ name:"Bench Press", sets:[{set:1,reps:10,weight:"75 kg",completed:true},{set:2,reps:9,weight:"75 kg",completed:true}] }], trainerReview:"Excellent consistency. Try adding 2.5 kg next week.", rating:5 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:2080, targetCalories:2100, water:3.0, entries:[{ time:"08:00", meal:"Oats + Protein", calories:420, protein:36, carbs:52, fat:8 },{ time:"13:00", meal:"Chicken + Rice", calories:620, protein:50, carbs:65, fat:12 },{ time:"19:00", meal:"Fish + Veggies", calories:520, protein:46, carbs:18, fat:20 }] }],
    progress_history: [{ date:"Jan 20", weight:84, bodyFat:20 },{ date:"Feb 15", weight:82, bodyFat:19 },{ date:"Mar 01", weight:80, bodyFat:18 },{ date:"Mar 28", weight:78, bodyFat:17 }],
  },
  {
    id: 8, name: "Meera Joshi", avatar: "MJ", goal: "Toning", progress: 73, sessions: 11, streak: 6, status: "On Track", lastSeen: "2 days ago", change: +1.2,
    age: 29, height: "5'6\"", weight: "62 kg", email: "meera@example.com", phone: "+91 21098 76543", joinDate: "Feb 05, 2026", targetWeight: "60 kg",
    sessions_list: [upperSession, legsSession, cardioSession, restSession], split: { id: 8, name: "Toning Plan", loop: true, days: [
      { day:1, dayName:"Mon", sessionId:5, type:"Upper" },{ day:2, dayName:"Tue", sessionId:3, type:"Legs" },{ day:3, dayName:"Wed", sessionId:6, type:"Cardio" },
      { day:4, dayName:"Thu", sessionId:4, type:"Rest" },{ day:5, dayName:"Fri", sessionId:5, type:"Upper" },{ day:6, dayName:"Sat", sessionId:3, type:"Legs" },{ day:7, dayName:"Sun", sessionId:4, type:"Rest" },
    ]},
    workoutLogs: [{ id:1, date:"2026-03-26", sessionName:"Upper Body", duration:"42 min", exercises:[{ name:"Bench Press", sets:[{set:1,reps:12,weight:"40 kg",completed:true}] }], rating:4 }],
    dietLogs: [{ id:1, date:"2026-03-28", totalCalories:1750, targetCalories:1800, water:2.5, entries:[{ time:"08:00", meal:"Smoothie + Egg", calories:360, protein:24, carbs:40, fat:10 },{ time:"13:00", meal:"Quinoa + Grilled Veg", calories:480, protein:22, carbs:68, fat:12 },{ time:"19:00", meal:"Soup + Roti", calories:380, protein:14, carbs:58, fat:8 },{ time:"21:00", meal:"Protein Shake", calories:200, protein:24, carbs:12, fat:4 }] }],
    progress_history: [{ date:"Feb 05", weight:64, bodyFat:28 },{ date:"Mar 01", weight:63, bodyFat:27 },{ date:"Mar 28", weight:62, bodyFat:26 }],
  },
];

export function getClient(id: number): Client | undefined {
  return clients.find((c) => c.id === id);
}

export function getWorkoutLog(clientId: number, logId: number): WorkoutLog | undefined {
  const client = getClient(clientId);
  return client?.workoutLogs.find((l) => l.id === logId);
}
