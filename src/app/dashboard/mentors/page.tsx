
"use client";

import React from 'react';
import { MentorCard } from '@/components/dashboard/mentor-card';
import type { Mentor } from '@/lib/types';
import { Users } from 'lucide-react';


// In a real application, this data would be fetched from a database.
const MOCK_MENTORS: Mentor[] = [
    {
        id: 1,
        name: 'Dr. Evelyn Reed',
        university: 'Stanford University',
        year: 'Graduate',
        major: 'Computer Science',
        avatarUrl: 'https://placehold.co/128x128.png',
        expertise: ['AI/ML', 'Essay Review', 'PhD Applications'],
        rating: 4.9,
        reviews: 87,
        price: 5000,
        isAvailable: true,
        synergyScore: 92,
    },
    {
        id: 2,
        name: 'Arjun Singh',
        university: 'IIT Bombay',
        year: 'Senior',
        major: 'Mechanical Engineering',
        avatarUrl: 'https://placehold.co/128x128.png',
        expertise: ['GATE Prep', 'Core Engineering', 'PSU Interviews'],
        rating: 4.8,
        reviews: 120,
        price: 3500,
        isAvailable: true,
        synergyScore: 78,
    },
    {
        id: 3,
        name: 'Priya Sharma',
        university: 'Lady Shri Ram College',
        year: 'Junior',
        major: 'Economics',
        avatarUrl: 'https://placehold.co/128x128.png',
        expertise: ['Liberal Arts', 'Internships', 'Debating'],
        rating: 4.9,
        reviews: 65,
        price: 4000,
        isAvailable: false,
        synergyScore: 85,
    },
     {
        id: 4,
        name: 'Rohan Mehta',
        university: 'BITS Pilani',
        year: 'Sophomore',
        major: 'Electrical Engineering',
        avatarUrl: 'https://placehold.co/128x128.png',
        expertise: ['Electronics', 'Coding', 'Hackathons'],
        rating: 4.7,
        reviews: 45,
        price: 3000,
        isAvailable: true,
        synergyScore: 65,
    }
];

export default function MentorsPage() {
  const sortedMentors = [...MOCK_MENTORS].sort((a, b) => (b.synergyScore || 0) - (a.synergyScore || 0));
  
  return (
    <>
      <div className="flex items-center">
        <h1 className="text-lg font-semibold md:text-2xl font-headline">Find Your Mentor</h1>
      </div>
       <p className="text-muted-foreground">Mentors are sorted by their **Synergy Score** with your profile.</p>
      
      {sortedMentors.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
          {sortedMentors.map((mentor) => (
            <MentorCard key={mentor.id} mentor={mentor} />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm mt-4">
          <div className="flex flex-col items-center gap-1 text-center">
            <Users className="h-12 w-12 text-muted-foreground" />
            <h3 className="text-2xl font-bold tracking-tight">No Mentors Yet</h3>
            <p className="text-sm text-muted-foreground">
              As mentors join the platform, they will appear here.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
