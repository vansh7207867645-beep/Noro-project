
import type { CareerInfo } from './types';

type CareerData = {
    [key: string]: CareerInfo;
}

export const CAREER_DATA: CareerData = {
    "Software Engineer": {
        title: "Software Engineer",
        description: "Software engineers design, develop, and maintain software systems. They use programming languages, engineering principles, and computer science knowledge to create everything from operating systems to mobile apps.",
        relevance: "Extremely High. Driven by AI, cloud computing, and cybersecurity needs, the demand for software engineers continues to grow exponentially.",
        jobGrowth: "+22%",
        competitionLevel: "High",
        avgSalary: "₹8-15 LPA (India), $100k-$150k (USA)",
        roi: "Very High. A computer science degree from a top university often pays for itself within a few years due to high starting salaries and strong career growth.",
        qualityOfLife: "Good to Excellent. Offers high pay, strong work-life balance (especially in established tech companies), and remote work opportunities. Can be demanding during product launches.",
        universities: [
            {
                name: "MIT (USA)",
                program: "B.S. in CS and Engineering",
                acceptanceRate: "<4%",
                requirements: ["Top 1% Academics", "STEM ECs", "Research", "SAT 1550+"]
            },
            {
                name: "Stanford University (USA)",
                program: "B.S. in Computer Science",
                acceptanceRate: "<4%",
                requirements: ["Holistic Excellence", "Leadership Roles", "Essays", "ACT 35+"]
            },
            {
                name: "IIT Bombay (India)",
                program: "B.Tech in CSE",
                acceptanceRate: "<1%",
                requirements: ["JEE Advanced Top 100", "Physics & Math", "Olympiads"]
            },
            {
                name: "NUS (Singapore)",
                program: "B.Computing (CS)",
                acceptanceRate: "~5-7%",
                requirements: ["High Grades (IB 42+)", "Strong Math/Physics", "Aptitude Test"]
            },
            {
                name: "UWaterloo (Canada)",
                program: "B.CS (Co-op)",
                acceptanceRate: "~5%",
                requirements: ["~95% Average", "Strong AIF", "Euclid Contest"]
            }
        ],
        topCompanies: [
            { name: "Google", avgSalary: "$180,000" },
            { name: "Microsoft", avgSalary: "$165,000" },
            { name: "Apple", avgSalary: "$175,000" },
            { name: "Atlassian", avgSalary: "₹25 LPA" },
        ],
        suggestedECs: [
            { title: "Contribute to Open Source", description: "Contribute code to a well-known open-source project on GitHub. Shows practical skills and collaboration.", tier: "High Impact" },
            { title: "Develop & Launch an App", description: "Create and publish a mobile or web app that solves a real-world problem. Demonstrates initiative and full-stack skills.", tier: "High Impact" },
            { title: "Compete in Hackathons", description: "Participate and place in national or international hackathons to showcase your problem-solving and coding speed.", tier: "Medium Impact" }
        ]
    },
    "Data Scientist": {
        title: "Data Scientist",
        description: "Data scientists use analytical, statistical, and programming skills to collect, analyze, and interpret large data sets. They use this information to help organizations make smarter business decisions.",
        relevance: "Sky-High. With the explosion of big data, AI, and machine learning, data scientists are among the most sought-after professionals globally.",
        jobGrowth: "+36%",
        competitionLevel: "High",
        avgSalary: "₹10-20 LPA (India), $120k-$170k (USA)",
        roi: "Excellent. Similar to software engineering, the high demand ensures a strong return on investment in education.",
        qualityOfLife: "Very Good. Typically project-based work with high intellectual stimulation. Can involve high-pressure deadlines, but roles are often flexible and well-compensated.",
        universities: [
            {
                name: "Carnegie Mellon (USA)",
                program: "B.S. in Stats & ML",
                acceptanceRate: "~11%",
                requirements: ["Quant-heavy Profile", "AI/ML Projects", "SAT 1520+"]
            },
            {
                name: "UC Berkeley (USA)",
                program: "B.A. in Data Science",
                acceptanceRate: "~14%",
                requirements: ["Top Public School Grades", "Diverse Interests", "Leadership"]
            },
            {
                name: "IIT Madras (India)",
                program: "B.S. in Data Science (Online)",
                acceptanceRate: "Open",
                requirements: ["Qualifier Process", "No JEE", "Aptitude"]
            },
            {
                name: "U of Toronto (Canada)",
                program: "Specialist in Stats, ML & AI",
                acceptanceRate: "~20%",
                requirements: ["High Grades (90%+)", "Calculus", "Interest in Stats"]
            }
        ],
        topCompanies: [
            { name: "Netflix", avgSalary: "$200,000" },
            { name: "Meta (Facebook)", avgSalary: "$180,000" },
            { name: "QuantCo", avgSalary: "₹35 LPA" },
            { name: "Uber", avgSalary: "$170,000" },
        ],
        suggestedECs: [
            { title: "Kaggle Competitions", description: "Participate and achieve a high rank in data science competitions on Kaggle. This is a direct showcase of your ML skills.", tier: "High Impact" },
            { title: "Data-driven Research Project", description: "Use public datasets (e.g., from WHO, World Bank) to conduct and publish a research study on a blog or pre-print server.", tier: "Medium Impact" },
            { title: "Create a Data Visualization Portfolio", description: "Use tools like Tableau or D3.js to create compelling visualizations that tell a story with data.", tier: "Foundation" }
        ]
    },
    "Investment Banker": {
        title: "Investment Banker",
        description: "Investment bankers help companies, governments, and other entities plan and manage financial aspects, including mergers, acquisitions, and raising capital by issuing stocks or bonds.",
        relevance: "High. While cyclical, the field remains a cornerstone of corporate finance and global economies. Skills are highly transferable.",
        jobGrowth: "+8%",
        competitionLevel: "High",
        avgSalary: "₹15-30 LPA (India, incl. bonus), $150k-$250k (USA, incl. bonus)",
        roi: "Exceptional (if successful). The high-pressure environment leads to very high compensation, but breaking in is extremely competitive.",
        qualityOfLife: "Challenging. Known for extremely long hours and high-stress environments, especially in the junior years. The financial rewards are the primary trade-off.",
        universities: [
            {
                name: "UPenn (Wharton)",
                program: "B.S. in Economics, Finance",
                acceptanceRate: "~6%",
                requirements: ["Exceptional Academics", "Business ECs", "Internships"]
            },
            {
                name: "NYU (Stern)",
                program: "B.S. in Business, Finance",
                acceptanceRate: "~8%",
                requirements: ["High Test Scores (SAT 1500+)", "Networking Skills"]
            },
            {
                name: "LSE (UK)",
                program: "BSc Finance",
                acceptanceRate: "~7%",
                requirements: ["A*A*A (Maths)", "Personal Statement", "Quant Skills"]
            },
             {
                name: "SRCC (India)",
                program: "B.Com (Hons)",
                acceptanceRate: "<1%",
                requirements: ["CUET Top %", "High Class 12 Score", "Economics/Commerce"]
            }
        ],
        topCompanies: [
            { name: "Goldman Sachs", avgSalary: "$220,000" },
            { name: "J.P. Morgan", avgSalary: "$210,000" },
            { name: "Morgan Stanley", avgSalary: "$215,000" },
            { name: "Bain Capital", avgSalary: "₹40 LPA" },
        ],
        suggestedECs: [
            { title: "Start and run a business", description: "Launch a small, profitable business. Shows initiative, financial acumen, and leadership.", tier: "High Impact" },
            { title: "Manage a Student Investment Fund", description: "Lead or play a key role in a university investment club that manages a real or simulated portfolio.", tier: "High Impact" },
            { title: "Finance Internship", description: "Secure a competitive internship at a boutique investment bank, private equity firm, or venture capital fund.", tier: "Medium Impact" }
        ]
    },
    "Management Consultant": {
        title: "Management Consultant",
        description: "Management consultants advise organizations on how to improve their performance, efficiency, and profitability. They analyze business problems, create solutions, and help companies implement them.",
        relevance: "Very High. Consulting skills like problem-solving, communication, and strategic analysis are valuable across all industries.",
        jobGrowth: "+11%",
        competitionLevel: "High",
        avgSalary: "₹18-25 LPA (India), $100k-$120k (USA)",
        roi: "Excellent. A top-tier consulting job is a fast-track to high-level business roles and provides exceptional networking opportunities.",
        qualityOfLife: "Demanding. Involves extensive travel, long hours, and high-pressure deadlines. The work is intellectually stimulating and team-oriented.",
        universities: [
            {
                name: "IIM Ahmedabad (India, PG)",
                program: "PGP in Management",
                acceptanceRate: "<1%",
                requirements: ["High CAT Score", "Strong Academics", "Leadership"]
            },
            {
                name: "INSEAD (France/Singapore, PG)",
                program: "MBA",
                acceptanceRate: "~30%",
                requirements: ["High GMAT", "Work Experience", "Global Mindset"]
            },
            {
                name: "Queen's University (Canada)",
                program: "Bachelor of Commerce",
                acceptanceRate: "<10%",
                requirements: ["High 90s Average", "Strong PSE", "Case Competitions"]
            },
             {
                name: "St. Stephen's College (India)",
                program: "B.A. (Hons) Economics",
                acceptanceRate: "<1%",
                requirements: ["Top CUET Score", "High Class 12 %", "Interview"]
            }
        ],
        topCompanies: [
            { name: "McKinsey & Company", avgSalary: "$112,000" },
            { name: "Boston Consulting Group (BCG)", avgSalary: "$110,000" },
            { name: "Bain & Company", avgSalary: "$115,000" },
            { name: "Tata Strategic Management", avgSalary: "₹22 LPA" },
        ],
        suggestedECs: [
            { title: "Win Case Competitions", description: "Excel in national or international business case competitions. This is the most direct way to showcase consulting skills.", tier: "High Impact" },
            { title: "Leadership in a Major Club", description: "Hold a significant leadership position (e.g., President, VP) in a large student organization, managing budgets and teams.", tier: "High Impact" },
            { title: "Pro-bono Consulting for NGOs", description: "Apply business skills to help a non-profit organization solve a real strategic challenge.", tier: "Medium Impact" }
        ]
    },
    "Doctor (Physician)": {
        title: "Doctor (Physician)",
        description: "Physicians diagnose and treat injuries or illnesses. They examine patients; take medical histories; prescribe medications; and order, perform, and interpret diagnostic tests.",
        relevance: "Perennially High. Healthcare is a fundamental need, ensuring constant demand for qualified doctors across all specializations.",
        jobGrowth: "+7%",
        competitionLevel: "High",
        avgSalary: "₹12-25 LPA (India, post-specialization), $200k-$350k (USA, post-residency)",
        roi: "Very Good, but long-term. The educational path is long (MBBS + Residency/MD) and expensive, but leads to a stable, high-income, and respected career.",
        qualityOfLife: "Varies Greatly. Can be extremely demanding with long hours, high stress, and emotional challenges. However, it offers immense personal fulfillment and job security.",
        universities: [
            {
                name: "AIIMS Delhi (India)",
                program: "MBBS",
                acceptanceRate: "<0.1%",
                requirements: ["Top NEET Rank", "Physics, Chem, Bio", "High Class 12"]
            },
            {
                name: "Johns Hopkins (USA)",
                program: "B.S. (Pre-Med) + MD",
                acceptanceRate: "~7%",
                requirements: ["Top STEM Grades", "Lab Research", "Clinical Volunteering", "MCAT"]
            },
            {
                name: "University of Toronto (Canada)",
                program: "Life Sciences + MD",
                acceptanceRate: "~8%",
                requirements: ["High 90s Average", "MCAT", "Essays/Interview"]
            },
             {
                name: "UCL (UK)",
                program: "MBBS/BSc",
                acceptanceRate: "~6%",
                requirements: ["A*AA (Chem & Bio)", "High BMAT score", "Interview"]
            }
        ],
        topCompanies: [
            { name: "Apollo Hospitals (India)", avgSalary: "₹15 LPA" },
            { name: "Max Healthcare (India)", avgSalary: "₹14 LPA" },
            { name: "Kaiser Permanente (USA)", avgSalary: "$250,000" },
            { name: "Mayo Clinic (USA)", avgSalary: "$280,000" },
        ],
        suggestedECs: [
            { title: "Clinical Volunteering", description: "Gain significant hours (150+) volunteering in a hospital or clinic setting. Shows commitment and firsthand experience.", tier: "High Impact" },
            { title: "Medical Research", description: "Work in a research lab (e.g., biology, biochemistry) and ideally get your name on a published paper or present at a symposium.", tier: "High Impact" },
            { title: "Shadowing Physicians", description: "Shadow multiple doctors in different specialties to understand the day-to-day realities of the medical profession.", tier: "Medium Impact" }
        ]
    },
    "Product Manager": {
        title: "Product Manager",
        description: "Product Managers are the 'CEOs' of a product, responsible for strategy, roadmap, and feature definition. They work with engineering, design, and marketing to build and launch successful products.",
        relevance: "Extremely High. A critical role in any tech company, bridging the gap between business, technology, and user experience.",
        jobGrowth: "+10%",
        competitionLevel: "High",
        avgSalary: "₹15-30 LPA (India), $120k-$180k (USA)",
        roi: "Excellent. Develops a versatile skill set that opens doors to leadership positions. High compensation and impact.",
        qualityOfLife: "Good. Highly collaborative and fast-paced. Can be stressful with the responsibility of a product's success, but offers significant autonomy and influence.",
        universities: [
            {
                name: "UC Berkeley (Haas, USA)",
                program: "MET (Management, Entrepreneurship, & Technology)",
                acceptanceRate: "<3%",
                requirements: ["CS+Business Focus", "Leadership", "Entrepreneurial ECs"]
            },
            {
                name: "UPenn (M&T, USA)",
                program: "The Jerome Fisher Program in M&T",
                acceptanceRate: "<5%",
                requirements: ["Dual-degree focus", "Exceptional STEM & Business acumen"]
            },
            {
                name: "IITs/IIMs (India)",
                program: "B.Tech + MBA",
                acceptanceRate: "Varies",
                requirements: ["Strong technical foundation", "Business internships", "Leadership"]
            }
        ],
        topCompanies: [
            { name: "Google", avgSalary: "$190,000" },
            { name: "Meta", avgSalary: "$185,000" },
            { name: "Microsoft", avgSalary: "$170,000" },
            { name: "Flipkart", avgSalary: "₹30 LPA" },
        ],
        suggestedECs: [
            { title: "Launch a Startup/Product", description: "The most direct experience. Take an idea from concept to launch, even on a small scale. Shows ownership and drive.", tier: "High Impact" },
            { title: "Lead a University Product Club", description: "Manage a product management club, host workshops, and run case competitions.", tier: "Medium Impact" },
            { title: "Side Projects with a Team", description: "Work with other students (designers, engineers) to build a project. Demonstrates cross-functional collaboration.", tier: "Medium Impact" }
        ]
    }
};
