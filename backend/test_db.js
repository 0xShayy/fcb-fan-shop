import 'dotenv/config'
import prisma from './src/lib/prisma.js'

console.log('DATABASE_URL:', process.env.DATABASE_URL); 

async function main() {
  try {
    await prisma.$connect();
    console.log("Connected to DataBase successfully!");
    
    const users = await prisma.user.findMany();
    console.log("Users:", users);
    
  } catch (error) {
    console.error("An ERROR has occured:", error);
  } finally {
    await prisma.$disconnect();
  }
}

main();