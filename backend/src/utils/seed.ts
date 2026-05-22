import mongoose from 'mongoose';
import dotenv from 'dotenv';
import College from '../models/College.js';
import Cutoff from '../models/Cutoff.js';
import User from '../models/User.js';
import Blog from '../models/Blog.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/college-predictor';

const collegesData = [
  {
    name: "COEP Technological University, Pune",
    code: "6006",
    location: "Pune",
    type: "Govt",
    autonomous: true,
    fees: 135000,
    hostelFees: 35000,
    placements: {
      highestPackage: 50.5,
      averagePackage: 11.2,
      placementRate: 94
    },
    ranking: { state: 1, national: 73 },
    facilities: ["Library", "Makerspace", "Hostel", "Sports Complex", "Wi-Fi Labs", "Gymkhana"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "Established in 1854, COEP is one of the oldest engineering colleges in Asia. It is highly prestigious and known for its stellar placements, rich heritage, and excellent club culture.",
    website: "https://www.coep.org.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Mechanical Engineering", intake: 120 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Veermata Jijabai Technological Institute (VJTI), Mumbai",
    code: "3012",
    location: "Mumbai",
    type: "Govt",
    autonomous: true,
    fees: 85000,
    hostelFees: 28000,
    placements: {
      highestPackage: 62.0,
      averagePackage: 12.5,
      placementRate: 96
    },
    ranking: { state: 2, national: 82 },
    facilities: ["Hostel", "Tech Labs", "High Speed Internet", "Placement Center", "Canteen"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
    description: "Located in Matunga, Mumbai, VJTI is a premier institution established in 1887. It is highly regarded for its excellent connection to top financial and tech firms in Mumbai.",
    website: "https://www.vjti.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Chemical Engineering", intake: 60 }
    ]
  },
  {
    name: "Sardar Patel Institute of Technology (SPIT), Mumbai",
    code: "3215",
    location: "Mumbai",
    type: "Private",
    autonomous: true,
    fees: 172000,
    hostelFees: 45000,
    placements: {
      highestPackage: 45.0,
      averagePackage: 10.5,
      placementRate: 92
    },
    ranking: { state: 3, national: 125 },
    facilities: ["Incubation Center", "Library", "Digital Labs", "Sports", "Cafeteria"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?w=800&auto=format&fit=crop&q=80",
    description: "SPIT is a premier private engineering college located in Andheri, Mumbai. It has consistently ranked among the top colleges for computer science education and corporate placements.",
    website: "https://www.spit.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Artificial Intelligence & Data Science", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Pune Institute of Computer Technology (PICT), Pune",
    code: "6271",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 130000,
    hostelFees: 38000,
    placements: {
      highestPackage: 44.0,
      averagePackage: 9.8,
      placementRate: 95
    },
    ranking: { state: 4, national: 140 },
    facilities: ["Computer Center", "Library", "Hostel", "Digital Hub", "Sports Ground"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80",
    description: "Known as the software factory of Pune, PICT is highly competitive and is a popular choice for students looking to secure top core software roles.",
    website: "https://pict.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Dwarkadas J. Sanghvi College of Engineering (DJSCE), Mumbai",
    code: "3199",
    location: "Mumbai",
    type: "Private",
    autonomous: true,
    fees: 205000,
    hostelFees: 60000,
    placements: {
      highestPackage: 38.0,
      averagePackage: 8.5,
      placementRate: 90
    },
    ranking: { state: 5, national: 155 },
    facilities: ["Auditorium", "Library", "Mac Lab", "Wi-Fi Campus", "Recreation Room"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "Located in Vile Parle, DJSCE is known for its excellent infrastructure, dynamic student chapters, and top results in competitive exams and placements.",
    website: "https://www.djsce.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Artificial Intelligence & Data Science", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Vishwakarma Institute of Technology (VIT), Pune",
    code: "6273",
    location: "Pune",
    type: "Private",
    autonomous: true,
    fees: 185000,
    hostelFees: 40000,
    placements: {
      highestPackage: 41.0,
      averagePackage: 7.8,
      placementRate: 89
    },
    ranking: { state: 6, national: 162 },
    facilities: ["Hostel", "Digital Classroom", "Workshop", "Cafeteria", "Sports Complex"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "VIT Pune is a premium autonomous engineering college located in Bibwewadi, Pune. It offers a project-centric curriculum that encourages student innovation and startup creation.",
    website: "https://www.vit.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 240 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Artificial Intelligence & Data Science", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 120 },
      { branch: "Mechanical Engineering", intake: 120 }
    ]
  },
  {
    name: "Walchand College of Engineering, Sangli",
    code: "6283",
    location: "Sangli",
    type: "Govt-Aided",
    autonomous: true,
    fees: 85000,
    hostelFees: 20000,
    placements: {
      highestPackage: 34.0,
      averagePackage: 8.2,
      placementRate: 91
    },
    ranking: { state: 7, national: 168 },
    facilities: ["Large Campus", "Central Library", "Historic Buildings", "Hostel", "High Performance Computing Lab"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "Founded in 1947, Walchand is located in Sangli. It has a beautiful 90-acre campus and is well-known for its rich academic legacy and highly competitive programming culture.",
    website: "https://www.walchandsangli.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 90 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "MKSSS's Cummins College of Engineering for Women, Pune",
    code: "6276",
    location: "Pune",
    type: "Private",
    autonomous: true,
    fees: 175000,
    hostelFees: 45000,
    placements: {
      highestPackage: 42.0,
      averagePackage: 9.1,
      placementRate: 97
    },
    ranking: { state: 8, national: 180 },
    facilities: ["Women's Hostel", "Innovation Lab", "Gym", "Library", "Cafeteria"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
    description: "Cummins is India's first all-women engineering college, backed by Cummins Inc. It features phenomenal placement rates, specifically with top-tier product tech companies.",
    website: "https://www.cumminscollege.org",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "Shri Ramdeobaba College of Engineering and Management (RCOEM), Nagpur",
    code: "4115",
    location: "Nagpur",
    type: "Private",
    autonomous: true,
    fees: 160000,
    hostelFees: 32000,
    placements: {
      highestPackage: 30.0,
      averagePackage: 6.8,
      placementRate: 88
    },
    ranking: { state: 9, national: 185 },
    facilities: ["Auditorium", "Library", "Basketball Court", "Tech Labs", "Digital Canteen"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?w=800&auto=format&fit=crop&q=80",
    description: "RCOEM is the premier engineering college in the Vidarbha region. It has a beautiful campus in Nagpur and is recognized for its strong alumni network and academic discipline.",
    website: "http://www.rknec.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "K. J. Somaiya College of Engineering (KJSCE), Mumbai",
    code: "3036",
    location: "Mumbai",
    type: "Private",
    autonomous: true,
    fees: 320000,
    hostelFees: 90000,
    placements: {
      highestPackage: 35.0,
      averagePackage: 8.0,
      placementRate: 87
    },
    ranking: { state: 10, national: 195 },
    facilities: ["Sports Track", "Robotics Lab", "Hostel Complex", "Big Library", "Auditorium"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "Located in Somaiya Vidyavihar campus in Mumbai, KJSCE boasts state-of-the-art sports facilities, a massive campus footprint, and top corporate linkups.",
    website: "https://kjsce.somaiya.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Government College of Engineering, Karad",
    code: "6278",
    location: "Karad",
    type: "Govt",
    autonomous: true,
    fees: 75000,
    hostelFees: 18000,
    placements: {
      highestPackage: 25.0,
      averagePackage: 5.8,
      placementRate: 85
    },
    ranking: { state: 11, national: 210 },
    facilities: ["Hostel", "Gym", "Playground", "Library", "Practical Workshops"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "GCE Karad is a government institute established in 1960. It has been a prominent center of technical learning in Western Maharashtra with affordable fee structures.",
    website: "http://www.gcekarad.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Government College of Engineering, Aurangabad",
    code: "2008",
    location: "Aurangabad",
    type: "Govt",
    autonomous: true,
    fees: 72000,
    hostelFees: 15000,
    placements: {
      highestPackage: 22.0,
      averagePackage: 5.5,
      placementRate: 82
    },
    ranking: { state: 12, national: 225 },
    facilities: ["Hostel", "Computer Center", "Workshop", "Playground"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "GECA was established in 1960 and is one of the premier institutes of Marathwada region. It provides strong foundational technical education under the state government.",
    website: "https://www.geca.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Sinhgad College of Engineering (SCOE), Pune",
    code: "6177",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 115000,
    hostelFees: 30000,
    placements: {
      highestPackage: 18.0,
      averagePackage: 4.8,
      placementRate: 80
    },
    ranking: { state: 25, national: 250 },
    facilities: ["Hostel", "Sports Ground", "Large Campus", "Canteen", "Central Library"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "Located in Vadgaon, Pune, Sinhgad College of Engineering has a vast campus and is known for its academic discipline and strong extracurricular participation.",
    website: "http://www.sinhgad.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 120 },
      { branch: "Mechanical Engineering", intake: 120 },
      { branch: "Civil Engineering", intake: 120 }
    ]
  },
  {
    name: "D. Y. Patil College of Engineering, Akurdi, Pune",
    code: "6272",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 125000,
    hostelFees: 35000,
    placements: {
      highestPackage: 26.0,
      averagePackage: 5.5,
      placementRate: 85
    },
    ranking: { state: 18, national: 220 },
    facilities: ["Hostel", "Canteen", "Computer Center", "Gymnasium", "Auditorium"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80",
    description: "Located in Akurdi, Pune, DYPCOE offers modern laboratory infrastructure and enjoys close proximity to the PCMC industrial area, boosting placement opportunities.",
    website: "https://www.dypcoei.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 120 },
      { branch: "Mechanical Engineering", intake: 120 }
    ]
  },
  {
    name: "Trinity College of Engineering and Research, Pune",
    code: "6622",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 85000,
    hostelFees: 25000,
    placements: {
      highestPackage: 12.0,
      averagePackage: 3.8,
      placementRate: 75
    },
    ranking: { state: 45, national: 290 },
    facilities: ["Hostel", "Sports Complex", "Green Campus", "Seminar Hall", "Library"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "Trinity College, located in Kondhwa Saswad road, features a green environment and affordable education with a focus on skill training and projects.",
    website: "https://www.kjsp.edu.in/tcoer",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Vidyalankar Institute of Technology (VIT), Mumbai",
    code: "3139",
    location: "Mumbai",
    type: "Private",
    autonomous: true,
    fees: 155000,
    hostelFees: 45000,
    placements: {
      highestPackage: 37.5,
      averagePackage: 5.2,
      placementRate: 82
    },
    ranking: { state: 20, national: 230 },
    facilities: ["Digital Library", "Makerspace", "Cafeteria", "State-of-the-art Labs", "Gym"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?w=800&auto=format&fit=crop&q=80",
    description: "Located in Wadala, Mumbai, Vidyalankar is renowned for its architectural design, highly tech-enabled campus, and active placement cell.",
    website: "https://vit.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Artificial Intelligence & Data Science", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "K. C. College of Engineering and Management Studies, Thane",
    code: "3210",
    location: "Mumbai",
    type: "Private",
    autonomous: false,
    fees: 98000,
    hostelFees: 28000,
    placements: {
      highestPackage: 15.0,
      averagePackage: 4.0,
      placementRate: 78
    },
    ranking: { state: 40, national: 280 },
    facilities: ["Library", "Tech Labs", "Seminar Room", "Canteen"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "Located in Thane near Mumbai, KCCE provides affordable engineering education with high emphasis on industry projects and student learning.",
    website: "https://kccemsr.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 90 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Priyadarshini College of Engineering, Nagpur",
    code: "4112",
    location: "Nagpur",
    type: "Private",
    autonomous: false,
    fees: 110000,
    hostelFees: 28000,
    placements: {
      highestPackage: 18.0,
      averagePackage: 4.2,
      placementRate: 80
    },
    ranking: { state: 35, national: 270 },
    facilities: ["Hostel", "Sports Grounds", "Practical Labs", "Auditorium", "Library"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "Priyadarshini is one of Nagpur's largest campuses, providing extensive engineering choices and good recruitment drives.",
    website: "https://www.pcenagpur.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 120 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "G. H. Raisoni College of Engineering, Nagpur",
    code: "4116",
    location: "Nagpur",
    type: "Private",
    autonomous: true,
    fees: 135000,
    hostelFees: 30000,
    placements: {
      highestPackage: 20.0,
      averagePackage: 4.5,
      placementRate: 82
    },
    ranking: { state: 22, national: 240 },
    facilities: ["Hostel", "Tech Lab", "Sports Facilities", "Canteen", "Incubation Center"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "GHRCE is a prominent autonomous private engineering institution in Nagpur, known for its research, patents, and active placements.",
    website: "https://ghrce.raisoni.net",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 180 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Artificial Intelligence & Data Science", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Sinhgad Institute of Technology and Science (SITS), Narhe, Pune",
    code: "6178",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 105000,
    hostelFees: 28000,
    placements: {
      highestPackage: 15.0,
      averagePackage: 4.2,
      placementRate: 78
    },
    ranking: { state: 32, national: 265 },
    facilities: ["Hostel", "Sports Ground", "Library", "Canteen"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
    description: "Located in Narhe, Pune, SITS offers quality engineering programs with active support for campus recruitments.",
    website: "http://www.sinhgad.edu/SITS",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Zeal College of Engineering and Research, Pune",
    code: "6282",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 95000,
    hostelFees: 25000,
    placements: {
      highestPackage: 14.0,
      averagePackage: 4.0,
      placementRate: 76
    },
    ranking: { state: 38, national: 275 },
    facilities: ["Hostel", "Gym", "Cafeteria", "Sports Ground"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "Zeal College in Narhe, Pune is known for its beautiful campus layout and student activities, delivering practical education.",
    website: "https://zealeducation.com",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "Alard College of Engineering and Management, Pune",
    code: "6625",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 88000,
    hostelFees: 24000,
    placements: {
      highestPackage: 10.0,
      averagePackage: 3.6,
      placementRate: 72
    },
    ranking: { state: 48, national: 295 },
    facilities: ["Library", "Canteen", "Computer Lab", "Sports"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "Located in Hinjawadi IT Park, Alard College provides proximity benefits to IT companies and affordable academic courses.",
    website: "https://alardinstitutes.com",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 }
    ]
  },
  {
    name: "Genba Sopanrao Moze College of Engineering, Pune",
    code: "6144",
    location: "Pune",
    type: "Private",
    autonomous: false,
    fees: 75000,
    hostelFees: 20000,
    placements: {
      highestPackage: 8.0,
      averagePackage: 3.2,
      placementRate: 70
    },
    ranking: { state: 52, national: 310 },
    facilities: ["Library", "Computer Lab", "Sports Ground", "Canteen"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "GS Moze College of Engineering offers affordable engineering courses at Balewadi and Wagholi campuses.",
    website: "http://www.mozecollege.org",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "K. J. Somaiya Institute of Technology, Sion, Mumbai",
    code: "3209",
    location: "Mumbai",
    type: "Private",
    autonomous: true,
    fees: 165000,
    hostelFees: 50000,
    placements: {
      highestPackage: 32.0,
      averagePackage: 6.8,
      placementRate: 88
    },
    ranking: { state: 15, national: 205 },
    facilities: ["Hostel", "Digital Hub", "Sports Ground", "Canteen", "Library"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?w=800&auto=format&fit=crop&q=80",
    description: "Located in Sion, Mumbai, KJSIT is highly reputed for computer science and IT programs, with strong placement rates.",
    website: "https://kjsit.somaiya.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Rizvi College of Engineering, Bandra, Mumbai",
    code: "3184",
    location: "Mumbai",
    type: "Private",
    autonomous: false,
    fees: 110000,
    hostelFees: 40000,
    placements: {
      highestPackage: 16.0,
      averagePackage: 4.5,
      placementRate: 78
    },
    ranking: { state: 34, national: 268 },
    facilities: ["Library", "Seminar Hall", "Canteen", "Practical Labs"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80",
    description: "Situated in Bandra West, Rizvi College of Engineering offers good infrastructure and convenient access for Mumbai students.",
    website: "https://engg.rizvi.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "Watumull Institute of Electronics Engineering, Mumbai",
    code: "3135",
    location: "Mumbai",
    type: "Private",
    autonomous: false,
    fees: 90000,
    hostelFees: 30000,
    placements: {
      highestPackage: 10.0,
      averagePackage: 3.8,
      placementRate: 72
    },
    ranking: { state: 50, national: 302 },
    facilities: ["Library", "Canteen", "Electronics Labs"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "Located in Worli, Watumull Institute specializes in electronic fields, offering quality vocational engineering courses.",
    website: "http://www.watumull.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Anjuman College of Engineering and Technology, Nagpur",
    code: "4118",
    location: "Nagpur",
    type: "Private",
    autonomous: false,
    fees: 85000,
    hostelFees: 20000,
    placements: {
      highestPackage: 12.0,
      averagePackage: 3.8,
      placementRate: 75
    },
    ranking: { state: 44, national: 292 },
    facilities: ["Library", "Hostel", "Sports Ground", "Canteen"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "Located in Sadar, Nagpur, Anjuman College has a history of offering engineering degrees with standard lab resources.",
    website: "https://www.anjumanengg.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "KDK College of Engineering, Nagpur",
    code: "4124",
    location: "Nagpur",
    type: "Private",
    autonomous: false,
    fees: 78000,
    hostelFees: 18000,
    placements: {
      highestPackage: 10.0,
      averagePackage: 3.5,
      placementRate: 70
    },
    ranking: { state: 48, national: 305 },
    facilities: ["Hostel", "Gym", "Library", "Canteen"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "Located in Nandanvan, Nagpur, KDK College of Engineering offers technical education at very affordable pricing.",
    website: "https://www.kdkce.edu",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Government College of Engineering, Jalgaon",
    code: "5004",
    location: "Jalgaon",
    type: "Govt",
    autonomous: true,
    fees: 82000,
    hostelFees: 15000,
    placements: {
      highestPackage: 18.0,
      averagePackage: 5.2,
      placementRate: 84
    },
    ranking: { state: 13, national: 235 },
    facilities: ["Hostel", "Library", "Labs", "Gymkhana"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "An autonomous institute of the Government of Maharashtra, located in Jalgaon, affiliated with KBCNMU.",
    website: "https://www.gcoej.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "SSBT's College of Engineering and Technology, Jalgaon",
    code: "5003",
    location: "Jalgaon",
    type: "Private",
    autonomous: false,
    fees: 76000,
    hostelFees: 22000,
    placements: {
      highestPackage: 12.0,
      averagePackage: 3.8,
      placementRate: 76
    },
    ranking: { state: 36, national: 298 },
    facilities: ["Big Campus", "Hostel", "Canteen", "Playground"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&auto=format&fit=crop&q=80",
    description: "Spread over 25 acres, SSBT COET is a prominent private college in Jalgaon providing quality technical education.",
    website: "https://www.sscoetjalgaon.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "K. K. Wagh Institute of Engineering Education and Research, Nashik",
    code: "5121",
    location: "Nashik",
    type: "Private",
    autonomous: true,
    fees: 132000,
    hostelFees: 35000,
    placements: {
      highestPackage: 28.0,
      averagePackage: 6.2,
      placementRate: 88
    },
    ranking: { state: 14, national: 215 },
    facilities: ["Hostel", "Makerspace", "Auditorium", "Gymnasium", "Central Library"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "The oldest and one of the most prestigious private engineering institutes in Nashik, known for excellent academic culture.",
    website: "https://engg.kkwagh.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Artificial Intelligence & Data Science", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Matoshri College of Engineering and Research Centre, Nashik",
    code: "5177",
    location: "Nashik",
    type: "Private",
    autonomous: false,
    fees: 92000,
    hostelFees: 24000,
    placements: {
      highestPackage: 14.0,
      averagePackage: 4.0,
      placementRate: 78
    },
    ranking: { state: 41, national: 288 },
    facilities: ["Hostel", "Sports complex", "Canteen", "Library"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "Matoshri College Nashik provides comprehensive engineering curriculum with focus on active industry collaboration.",
    website: "https://engg.matoshri.edu.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 }
    ]
  },
  {
    name: "Government College of Engineering, Amravati",
    code: "1002",
    location: "Amravati",
    type: "Govt",
    autonomous: true,
    fees: 85000,
    hostelFees: 18000,
    placements: {
      highestPackage: 22.0,
      averagePackage: 5.6,
      placementRate: 85
    },
    ranking: { state: 12, national: 220 },
    facilities: ["Library", "Makerspace", "Hostel", "Sports ground"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&auto=format&fit=crop&q=80",
    description: "An autonomous institute established in 1964, Government College of Engineering Amravati is highly respected in Vidarbha.",
    website: "https://www.gcoea.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "SGGSIET, Nanded",
    code: "2020",
    location: "Nanded",
    type: "Govt",
    autonomous: true,
    fees: 91000,
    hostelFees: 20000,
    placements: {
      highestPackage: 32.0,
      averagePackage: 6.8,
      placementRate: 90
    },
    ranking: { state: 10, national: 190 },
    facilities: ["Large Campus", "Research Labs", "Big Library", "Hostel", "Wi-Fi Hub"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1607237138185-eedd996c5c0c?w=800&auto=format&fit=crop&q=80",
    description: "Shri Guru Gobind Singhji Institute of Engineering and Technology Nanded is a premier state-government aided autonomous institute.",
    website: "https://sggs.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 120 }
    ]
  },
  {
    name: "Walchand Institute of Technology (WIT), Solapur",
    code: "6220",
    location: "Solapur",
    type: "Private",
    autonomous: true,
    fees: 122000,
    hostelFees: 30000,
    placements: {
      highestPackage: 20.0,
      averagePackage: 5.0,
      placementRate: 86
    },
    ranking: { state: 16, national: 245 },
    facilities: ["Hostel", "Modern Classrooms", "Tech Labs", "Cafeteria"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1498243691581-b145c3f54a91?w=800&auto=format&fit=crop&q=80",
    description: "WIT Solapur is an autonomous engineering institution known for its high academic standards and student performance.",
    website: "https://www.witsolapur.org",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 120 },
      { branch: "Information Technology", intake: 120 },
      { branch: "Electronics & Telecommunication", intake: 60 }
    ]
  },
  {
    name: "Government College of Engineering, Chandrapur",
    code: "4004",
    location: "Chandrapur",
    type: "Govt",
    autonomous: false,
    fees: 68000,
    hostelFees: 12000,
    placements: {
      highestPackage: 15.0,
      averagePackage: 4.2,
      placementRate: 78
    },
    ranking: { state: 28, national: 260 },
    facilities: ["Hostel", "Playground", "Practical Labs", "Canteen"],
    logo: "https://images.unsplash.com/photo-1592280771190-3e2e4d571952?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1562774053-701939374585?w=800&auto=format&fit=crop&q=80",
    description: "A prominent government institute in Vidarbha's industrial belt, providing standard technical curriculum.",
    website: "https://www.gcoec.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Mechanical Engineering", intake: 60 },
      { branch: "Civil Engineering", intake: 60 }
    ]
  },
  {
    name: "Dr. Babasaheb Ambedkar Technological University (DBATU), Lonere",
    code: "3002",
    location: "Lonere",
    type: "Govt",
    autonomous: true,
    fees: 88000,
    hostelFees: 15000,
    placements: {
      highestPackage: 24.0,
      averagePackage: 5.5,
      placementRate: 85
    },
    ranking: { state: 11, national: 200 },
    facilities: ["Big Campus", "Hostels", "Library", "Advanced Labs", "Sports"],
    logo: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop&q=60",
    image: "https://images.unsplash.com/photo-1525921429624-479b6c294548?w=800&auto=format&fit=crop&q=80",
    description: "A state technological university located at Lonere in Raigad district, acting as the affiliating university for engineering colleges in Maharashtra.",
    website: "https://dbatu.ac.in",
    seatMatrix: [
      { branch: "Computer Engineering", intake: 60 },
      { branch: "Information Technology", intake: 60 },
      { branch: "Electronics & Telecommunication", intake: 60 },
      { branch: "Chemical Engineering", intake: 60 }
    ]
  }
];

// Helper to generate cutoffs based on base parameters
const generateCutoffs = (collegeId: mongoose.Types.ObjectId, collegeName: string, branches: string[], location: string) => {
  const cutoffs: any[] = [];
  const categories = ["OPEN", "OBC", "SC", "ST", "EWS", "TFWS"];
  const rounds = [1, 2, 3];
  const years = [2023, 2024];

  // Base percentiles for colleges to keep mock cutoffs aligned with reputation
    let basePercentile = 98.5;
    if (collegeName.includes("COEP")) basePercentile = 99.4;
    else if (collegeName.includes("VJTI")) basePercentile = 99.5;
    else if (collegeName.includes("SPIT")) basePercentile = 98.7;
    else if (collegeName.includes("PICT")) basePercentile = 98.9;
    else if (collegeName.includes("Sangli")) basePercentile = 97.2;
    else if (collegeName.includes("Cummins")) basePercentile = 96.8;
    else if (collegeName.includes("DJSCE")) basePercentile = 97.8;
    else if (collegeName.includes("VIT")) basePercentile = 96.5;
    else if (collegeName.includes("Ramdeobaba")) basePercentile = 94.5;
    else if (collegeName.includes("Somaiya")) basePercentile = 95.8;
    else if (collegeName.includes("Karad")) basePercentile = 93.8;
    else if (collegeName.includes("Aurangabad")) basePercentile = 92.5;
    else if (collegeName.includes("Sinhgad")) basePercentile = 78.0;
    else if (collegeName.includes("DY Patil")) basePercentile = 85.0;
    else if (collegeName.includes("Trinity")) basePercentile = 68.0;
    else if (collegeName.includes("Vidyalankar")) basePercentile = 82.0;
    else if (collegeName.includes("K. C. College")) basePercentile = 70.0;
    else if (collegeName.includes("Priyadarshini")) basePercentile = 72.0;
    else if (collegeName.includes("Raisoni")) basePercentile = 75.0;
    else if (collegeName.includes("SITS")) basePercentile = 72.0;
    else if (collegeName.includes("Zeal")) basePercentile = 67.0;
    else if (collegeName.includes("Alard")) basePercentile = 60.0;
    else if (collegeName.includes("Moze")) basePercentile = 55.0;
    else if (collegeName.includes("Sion")) basePercentile = 88.0;
    else if (collegeName.includes("Rizvi")) basePercentile = 75.0;
    else if (collegeName.includes("Watumull")) basePercentile = 65.0;
    else if (collegeName.includes("Anjuman")) basePercentile = 68.0;
    else if (collegeName.includes("KDK")) basePercentile = 60.0;
    else if (collegeName.includes("Jalgaon")) basePercentile = 85.0;
    else if (collegeName.includes("K. K. Wagh")) basePercentile = 91.5;
    else if (collegeName.includes("Matoshri")) basePercentile = 72.0;
    else if (collegeName.includes("Amravati")) basePercentile = 89.0;
    else if (collegeName.includes("SGGSIET")) basePercentile = 92.5;
    else if (collegeName.includes("WIT")) basePercentile = 84.0;
    else if (collegeName.includes("Chandrapur")) basePercentile = 78.0;
    else if (collegeName.includes("DBATU")) basePercentile = 88.0;

  branches.forEach(branch => {
    // Branch modifier: CS/IT are highest, ENTC moderate, Mech/Civil lower
    let branchModifier = 0;
    if (branch === "Computer Engineering") branchModifier = 0;
    else if (branch === "Information Technology") branchModifier = -0.5;
    else if (branch === "Artificial Intelligence & Data Science") branchModifier = -0.9;
    else if (branch === "Electronics & Telecommunication") branchModifier = -2.2;
    else if (branch === "Mechanical Engineering") branchModifier = -5.5;
    else if (branch === "Civil Engineering") branchModifier = -7.5;
    else if (branch === "Chemical Engineering") branchModifier = -6.0;

    years.forEach(year => {
      // Year modifier: 2024 percentiles slightly higher
      const yearModifier = year === 2024 ? 0.15 : 0;

      rounds.forEach(round => {
        // Round modifier: Cutoffs go down slightly in round 2 & 3
        const roundModifier = (round - 1) * -0.35;

        categories.forEach(category => {
          // Category modifier: OPEN/TFWS highest, SC/ST lowest
          let catModifier = 0;
          if (category === "OPEN") catModifier = 0;
          else if (category === "TFWS") catModifier = 0.25; // TFWS is highly competitive, often higher than OPEN
          else if (category === "EWS") catModifier = -0.8;
          else if (category === "OBC") catModifier = -1.2;
          else if (category === "SC") catModifier = -5.0;
          else if (category === "ST") catModifier = -12.0;

          // MHT-CET Cutoff
          let cetPercentile = basePercentile + branchModifier + yearModifier + roundModifier + catModifier;
          if (cetPercentile > 99.99) cetPercentile = 99.99;
          if (cetPercentile < 60) cetPercentile = 60 + Math.random() * 5;

          // Rounding to 4 decimals (CET standard)
          cetPercentile = Math.round(cetPercentile * 10000) / 10000;
          const cetRank = Math.round((100 - cetPercentile) * 1500 + 100);

          // Seat Types: GOPENH (General Open Home), GOPENO (General Open Other state/city), LOPENH (Ladies Open Home)
          // Home University logic:
          // If college is in Pune, candidates from Pune region get Home University (H) seats, others get Other than Home University (O)
          // Usually H is slightly lower cutoff than O for the same region's students.
          const suffixes = ["H", "O"];
          suffixes.forEach(seatTypeSuffix => {
            let seatType = `G${category}${seatTypeSuffix}`;
            if (category === "TFWS") seatType = "TFWS";
            if (category === "EWS") seatType = "EWS";

            // Ladies seat type option
            let ladiesSeatType = `L${category}${seatTypeSuffix}`;

            // General seat type entry
            cutoffs.push({
              collegeId,
              collegeName,
              branch,
              category,
              seatType,
              percentile: cetPercentile,
              rank: cetRank,
              round,
              year,
              examType: "MHT-CET"
            });

            // Ladies seat type entry (usually slightly lower than General)
            if (category !== "TFWS" && category !== "EWS") {
              let ladiesPercentile = cetPercentile - 0.25;
              if (ladiesPercentile < 50) ladiesPercentile = 50;
              ladiesPercentile = Math.round(ladiesPercentile * 10000) / 10000;

              cutoffs.push({
                collegeId,
                collegeName,
                branch,
                category,
                seatType: ladiesSeatType,
                percentile: ladiesPercentile,
                rank: Math.round(cetRank * 1.05),
                round,
                year,
                examType: "MHT-CET"
              });
            }
          });
        });

        // JEE Cutoff (simulated for All India Seats - usually just OPEN category)
        let jeePercentile = basePercentile - 1.5 + branchModifier + roundModifier;
        if (jeePercentile > 99.9) jeePercentile = 99.9;
        if (jeePercentile < 70) jeePercentile = 70;
        jeePercentile = Math.round(jeePercentile * 10000) / 10000;
        const jeeRank = Math.round((100 - jeePercentile) * 12000 + 500);

        cutoffs.push({
          collegeId,
          collegeName,
          branch,
          category: "OPEN",
          seatType: "AI", // All India (JEE Seat)
          percentile: jeePercentile,
          rank: jeeRank,
          round,
          year,
          examType: "JEE"
        });
      });
    });
  });

  return cutoffs;
};

const seedBlogs = [
  {
    title: "MHT-CET 2026 CAP Rounds Strategy: Avoid These Major Mistakes",
    slug: "mht-cet-cap-rounds-strategy-2026",
    summary: "A comprehensive guide on how to arrange your option form, choose the right betterment option, and lock seats during MHT-CET central admission process (CAP).",
    content: `## Strategy for CAP Option Forms

Participating in the Centralized Admission Process (CAP) for Maharashtra Engineering colleges can be highly stressful. A single error in your option form order can cost you a seat at your dream college. Here is a step-by-step roadmap to maximize your chances.

### 1. The Golden Rule of Option Form: Ascending Order of Preference
The system parses your options starting from Option 1. If you qualify for Option 1, it will be **automatically frozen**, and you **MUST** take admission there. You will be out of subsequent CAP rounds. Therefore, **never put a college you do not want to join at Option 1**.

### 2. Categorize Colleges: Dream, Target, Safe
- **Options 1 to 5 (Dream Colleges)**: Colleges whose cutoffs are 0.5% - 2% higher than your score.
- **Options 6 to 15 (Target/Moderate Colleges)**: Colleges whose cutoffs align perfectly with your percentile (+/- 0.5%).
- **Options 16 to 25 (Safe Colleges)**: Colleges where your percentile is at least 1.5% higher than the previous year's cutoff. This guarantees you a fallback option in Round 1.

### 3. Betterment vs Freeze
- **Auto-Freeze**: If you get your Choice #1, it is auto-frozen. You must pay seat acceptance fee and report to the college.
- **Self-Freeze**: If you get, say, Choice #5, and you are 100% satisfied and do not want to participate in further rounds, you can manually freeze the seat.
- **Not-Freeze (Betterment)**: If you get Choice #5, but want to try for choices 1-4 in the next round, accept the seat by paying the fee (Rs. 1,000) and choose "Betterment". Your Choice #5 remains safe while you search for better options.

*Good luck with your option forms! Use our AI predictor tool to categorize your dream, moderate, and safe colleges automatically.*`,
    author: "Prof. Anil Patil (Ex-CAP Coordinator)",
    tags: ["CAP Rounds", "MHT-CET", "Admission Strategy"],
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&auto=format&fit=crop&q=80"
  },
  {
    title: "Top 10 Engineering Colleges in Maharashtra: Placement Analysis",
    slug: "top-10-engineering-colleges-maharashtra-placements",
    summary: "Check out detailed insights on average packages, top recruiters, and placement rates for top colleges like COEP, VJTI, SPIT, and PICT.",
    content: `## Placement Analysis (Latest Data)

Choosing an engineering college requires careful assessment of its placement statistics. In Maharashtra, a few institutions stand out significantly in terms of packages and recruiter density.

### 1. Veermata Jijabai Technological Institute (VJTI), Mumbai
- **Average Package (CS/IT)**: Rs. 18.5 LPA
- **Overall Average Package**: Rs. 12.5 LPA
- **Highest Package**: Rs. 62 LPA
- **Key Recruiters**: Google, Microsoft, Morgan Stanley, Amazon.

### 2. COEP Technological University, Pune
- **Average Package (CS/IT)**: Rs. 16.2 LPA
- **Overall Average Package**: Rs. 11.2 LPA
- **Highest Package**: Rs. 50.5 LPA
- **Key Recruiters**: Texas Instruments, Bajaj Auto, Microsoft, Goldman Sachs.

### 3. Pune Institute of Computer Technology (PICT), Pune
- **Average Package (CS/IT)**: Rs. 12.8 LPA
- **Overall Average Package**: Rs. 9.8 LPA
- **Highest Package**: Rs. 44 LPA
- **Key Recruiters**: Bloomberg, PhonePe, Mastercard, UBS.

### Comparison Table
| College | Avg Package (Overall) | Placement Rate | Fees (per annum) |
|---|---|---|---|
| VJTI Mumbai | 12.5 LPA | 96% | ₹85,000 |
| COEP Pune | 11.2 LPA | 94% | ₹1,35,000 |
| SPIT Mumbai | 10.5 LPA | 92% | ₹1,72,000 |
| PICT Pune | 9.8 LPA | 95% | ₹1,30,000 |

Use our comparison tool to contrast these colleges' infrastructure and facilities side-by-side!`,
    author: "Sneha Deshmukh (Placement Specialist)",
    tags: ["Placements", "Engineering Colleges", "College Rankings"],
    image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80"
  }
];

const seedDatabase = async () => {
  try {
    console.log('Connecting to database:', MONGODB_URI);
    await mongoose.connect(MONGODB_URI);
    console.log('Database connected successfully!');

    // Clear existing data
    await College.deleteMany({});
    await Cutoff.deleteMany({});
    await Blog.deleteMany({});
    await User.deleteMany({});
    console.log('Cleared existing database entries.');

    // Create Admin User
    const hashedAdminPassword = await bcrypt.hash('admin123', 10);
    const adminUser = new User({
      name: 'Admissions Admin',
      email: 'admin@predictor.com',
      password: hashedAdminPassword,
      role: 'admin',
      category: 'OPEN',
      gender: 'Male',
      homeUniversity: 'Pune'
    });
    await adminUser.save();

    // Create regular User
    const hashedUserPassword = await bcrypt.hash('user123', 10);
    const regularUser = new User({
      name: 'Mayur Aspirant',
      email: 'student@gmail.com',
      password: hashedUserPassword,
      role: 'user',
      cetPercentile: 98.5,
      jeePercentile: 95.0,
      category: 'OPEN',
      gender: 'Male',
      homeUniversity: 'Pune',
      tfws: false,
      ews: false
    });
    await regularUser.save();
    console.log('Created Admin and Demo student users.');

    // Save colleges and generate cutoffs
    let allCutoffs: any[] = [];
    for (const colData of collegesData) {
      const collegeDoc = new College(colData);
      const savedCollege = await collegeDoc.save();

      const branches = colData.seatMatrix.map(b => b.branch);
      const collegeCutoffs = generateCutoffs(savedCollege._id as mongoose.Types.ObjectId, savedCollege.name, branches, savedCollege.location);
      allCutoffs = allCutoffs.concat(collegeCutoffs);
    }
    console.log(`Saved ${collegesData.length} colleges.`);

    // Insert cutoffs in chunks to prevent memory crashes
    const chunkSize = 1000;
    for (let i = 0; i < allCutoffs.length; i += chunkSize) {
      const chunk = allCutoffs.slice(i, i + chunkSize);
      await Cutoff.insertMany(chunk);
    }
    console.log(`Successfully seeded ${allCutoffs.length} cutoff rows.`);

    // Seed Blogs
    await Blog.insertMany(seedBlogs);
    console.log('Seeded blog posts.');

    console.log('Database Seeding Completed Successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error during database seeding:', error);
    process.exit(1);
  }
};

seedDatabase();
