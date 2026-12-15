// Sample users for the in-memory repository (phase 1).
// In phase 2 this same list can seed the database.

const firstNames = [
  'Aarav', 'Priya', 'Rohan', 'Ananya', 'Vikram', 'Sneha', 'Arjun', 'Kavya',
  'Rahul', 'Meera', 'Karan', 'Isha', 'Aditya', 'Neha', 'Siddharth', 'Pooja',
  'Nikhil', 'Divya', 'Manish', 'Riya', 'Amit', 'Shreya', 'Varun', 'Tanya', 'Deepak',
];
const lastNames = [
  'Sharma', 'Verma', 'Patel', 'Iyer', 'Reddy', 'Gupta', 'Nair', 'Joshi',
  'Mehta', 'Kapoor', 'Singh', 'Rao', 'Das', 'Bose', 'Kulkarni', 'Malhotra',
  'Chopra', 'Menon', 'Agarwal', 'Saxena', 'Pillai', 'Bhat', 'Sinha', 'Dutta', 'Mishra',
];
const roles = ['admin', 'editor', 'viewer'];

const seedUsers = firstNames.map((first, i) => {
  const last = lastNames[i];
  return {
    id: String(i + 1),
    name: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    role: roles[i % roles.length],
    status: i % 4 === 3 ? 'inactive' : 'active',
    createdAt: new Date(Date.UTC(2026, 0, 1 + i)).toISOString(),
  };
});

module.exports = { seedUsers };
