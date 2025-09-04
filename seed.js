const mongoose = require('mongoose');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const FeeStructure = require('./models/FeeStructure');
const Vehicle = require('./models/Vehicle');

const MONGODB_URI = 'mongodb+srv://Admin:98rdXQTt6xVkYT8l@cluster0.a47qwsr.mongodb.net/safego-admin';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ Connected to MongoDB Atlas');
  seedData();
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err);
  process.exit(1);
});

async function seedData() {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Transaction.deleteMany({});
    await FeeStructure.deleteMany({});
    await Vehicle.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = new User({
      username: 'admin',
      email: 'admin@safego.com',
      password: 'admin123',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin',
      phone: '+1234567890',
      isActive: true
    });
    await adminUser.save();

    // Create driver users
    const driver1 = new User({
      username: 'driver1',
      email: 'driver1@safego.com',
      password: 'admin123',
      firstName: 'John',
      lastName: 'Driver',
      role: 'driver',
      phone: '+1234567891',
      isActive: true,
      driverLicense: 'DL123456789'
    });
    await driver1.save();

    const driver2 = new User({
      username: 'driver2',
      email: 'driver2@safego.com',
      password: 'admin123',
      firstName: 'Sarah',
      lastName: 'Wilson',
      role: 'driver',
      phone: '+1234567892',
      isActive: true,
      driverLicense: 'DL987654321'
    });
    await driver2.save();

    // Create coordinator users
    const coordinator1 = new User({
      username: 'coordinator1',
      email: 'coordinator1@safego.com',
      password: 'admin123',
      firstName: 'Mike',
      lastName: 'Coordinator',
      role: 'coordinator',
      phone: '+1234567893',
      isActive: true
    });
    await coordinator1.save();

    // Create parent users
    const parent1 = new User({
      username: 'parent1',
      email: 'parent1@example.com',
      password: 'admin123',
      firstName: 'Alice',
      lastName: 'Johnson',
      role: 'parent',
      phone: '+1234567894',
      isActive: true
    });
    await parent1.save();

    const parent2 = new User({
      username: 'parent2',
      email: 'parent2@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      firstName: 'Bob',
      lastName: 'Smith',
      role: 'parent',
      phone: '+1234567895',
      isActive: true
    });
    await parent2.save();

    const parent3 = new User({
      username: 'parent3',
      email: 'parent3@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      firstName: 'Carol',
      lastName: 'Davis',
      role: 'parent',
      phone: '+1234567896',
      isActive: true
    });
    await parent3.save();

    const parent4 = new User({
      username: 'parent4',
      email: 'parent4@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      firstName: 'David',
      lastName: 'Brown',
      role: 'parent',
      phone: '+1234567897',
      isActive: true
    });
    await parent4.save();

    const parent5 = new User({
      username: 'parent5',
      email: 'parent5@example.com',
      password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // password
      firstName: 'Emma',
      lastName: 'Wilson',
      role: 'parent',
      phone: '+1234567898',
      isActive: true
    });
    await parent5.save();

    console.log('👥 Created users');

    // Create fee structures
    const feeStructure1 = new FeeStructure({
      routeName: 'Downtown Express',
      routeCode: 'DT001',
      distance: 8.5,
      distanceUnit: 'km',
      destination: 'Downtown School District',
      pricing: {
        monthly: 1200,
        yearly: 12000
      },
      discount: 10,
      yearlySavings: 1200,
      isActive: true
    });
    await feeStructure1.save();

    const feeStructure2 = new FeeStructure({
      routeName: 'Suburban Route A',
      routeCode: 'SR001',
      distance: 12.3,
      distanceUnit: 'km',
      destination: 'Suburban High School',
      pricing: {
        monthly: 1500,
        yearly: 15000
      },
      discount: 12,
      yearlySavings: 1800,
      isActive: true
    });
    await feeStructure2.save();

    const feeStructure3 = new FeeStructure({
      routeName: 'City Center Loop',
      routeCode: 'CC001',
      distance: 6.2,
      distanceUnit: 'km',
      destination: 'City Center Elementary',
      pricing: {
        monthly: 900,
        yearly: 9000
      },
      discount: 8,
      yearlySavings: 720,
      isActive: true
    });
    await feeStructure3.save();

    const feeStructure4 = new FeeStructure({
      routeName: 'Rural Express',
      routeCode: 'RE001',
      distance: 18.7,
      distanceUnit: 'km',
      destination: 'Rural Community School',
      pricing: {
        monthly: 1800,
        yearly: 18000
      },
      discount: 15,
      yearlySavings: 2700,
      isActive: true
    });
    await feeStructure4.save();

    const feeStructure5 = new FeeStructure({
      routeName: 'University Shuttle',
      routeCode: 'US001',
      distance: 15.4,
      distanceUnit: 'km',
      destination: 'University Preparatory',
      pricing: {
        monthly: 1600,
        yearly: 16000
      },
      discount: 13,
      yearlySavings: 2080,
      isActive: true
    });
    await feeStructure5.save();

    console.log('💰 Created fee structures');

    // Create vehicles
    const vehicle1 = new Vehicle({
      vehicleNumber: 'BUS001',
      vehicleType: 'school_bus',
      capacity: 45,
      make: 'Blue Bird',
      model: 'Vision',
      year: 2020,
      licensePlate: 'ABC123',
      color: 'Yellow',
      fuelType: 'diesel',
      currentDriver: driver1._id,
      assignedRoute: feeStructure1._id,
      status: 'available',
      safetyEquipment: {
        firstAidKit: true,
        fireExtinguisher: true,
        emergencyExit: true,
        seatBelts: true,
        gpsTracker: true
      },
      mileage: 25000,
      fuelLevel: 85
    });
    await vehicle1.save();

    const vehicle2 = new Vehicle({
      vehicleNumber: 'BUS002',
      vehicleType: 'minibus',
      capacity: 25,
      make: 'Ford',
      model: 'Transit',
      year: 2021,
      licensePlate: 'DEF456',
      color: 'White',
      fuelType: 'diesel',
      currentDriver: driver2._id,
      assignedRoute: feeStructure3._id,
      status: 'available',
      safetyEquipment: {
        firstAidKit: true,
        fireExtinguisher: true,
        emergencyExit: true,
        seatBelts: true,
        gpsTracker: true
      },
      mileage: 18000,
      fuelLevel: 90
    });
    await vehicle2.save();

    // Update drivers with their assigned vehicles
    driver1.vehicleAssigned = vehicle1._id;
    await driver1.save();

    driver2.vehicleAssigned = vehicle2._id;
    await driver2.save();

    const vehicle3 = new Vehicle({
      vehicleNumber: 'BUS003',
      vehicleType: 'school_bus',
      capacity: 50,
      make: 'Thomas',
      model: 'Saf-T-Liner',
      year: 2019,
      licensePlate: 'GHI789',
      color: 'Yellow',
      fuelType: 'diesel',
      assignedRoute: feeStructure2._id,
      status: 'maintenance',
      safetyEquipment: {
        firstAidKit: true,
        fireExtinguisher: true,
        emergencyExit: true,
        seatBelts: true,
        gpsTracker: true
      },
      mileage: 35000,
      fuelLevel: 60,
      lastMaintenance: new Date('2024-01-15'),
      nextMaintenance: new Date('2024-04-15')
    });
    await vehicle3.save();

    const vehicle4 = new Vehicle({
      vehicleNumber: 'BUS004',
      vehicleType: 'minibus',
      capacity: 20,
      make: 'Mercedes',
      model: 'Sprinter',
      year: 2022,
      licensePlate: 'JKL012',
      color: 'Silver',
      fuelType: 'diesel',
      assignedRoute: feeStructure5._id,
      status: 'available',
      safetyEquipment: {
        firstAidKit: true,
        fireExtinguisher: true,
        emergencyExit: true,
        seatBelts: true,
        gpsTracker: true
      },
      mileage: 12000,
      fuelLevel: 95
    });
    await vehicle4.save();

    console.log('🚌 Created vehicles');

    // Create transactions
    const transactionData = [
      {
        studentName: 'Emma Johnson',
        parentId: parent1._id,
        amount: 1200,
        description: 'Monthly transportation fee - Downtown Express',
        route: 'Downtown Express',
        receiptNumber: 'TXN001',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-05')
      },
      {
        studentName: 'Michael Smith',
        parentId: parent2._id,
        amount: 1500,
        description: 'Monthly transportation fee - Suburban Route A',
        route: 'Suburban Route A',
        receiptNumber: 'TXN002',
        paymentMethod: 'cash',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-08')
      },
      {
        studentName: 'Sarah Davis',
        parentId: parent3._id,
        amount: 900,
        description: 'Monthly transportation fee - City Center Loop',
        route: 'City Center Loop',
        receiptNumber: 'TXN003',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'pending',
        createdAt: new Date('2024-01-10')
      },
      {
        studentName: 'James Wilson',
        parentId: parent4._id,
        amount: 1800,
        description: 'Monthly transportation fee - Rural Express',
        route: 'Rural Express',
        receiptNumber: 'TXN004',
        paymentMethod: 'cash',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-12')
      },
      {
        studentName: 'Lisa Brown',
        parentId: parent5._id,
        amount: 1600,
        description: 'Monthly transportation fee - University Shuttle',
        route: 'University Shuttle',
        receiptNumber: 'TXN005',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-15')
      },
      {
        studentName: 'Tom Johnson',
        parentId: parent1._id,
        amount: 1200,
        description: 'Monthly transportation fee - Downtown Express',
        route: 'Downtown Express',
        receiptNumber: 'TXN006',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-18')
      },
      {
        studentName: 'Anna Smith',
        parentId: parent2._id,
        amount: 1500,
        description: 'Monthly transportation fee - Suburban Route A',
        route: 'Suburban Route A',
        receiptNumber: 'TXN007',
        paymentMethod: 'cash',
        transactionType: 'monthly_fee',
        status: 'failed',
        createdAt: new Date('2024-01-20')
      },
      {
        studentName: 'Peter Davis',
        parentId: parent3._id,
        amount: 900,
        description: 'Monthly transportation fee - City Center Loop',
        route: 'City Center Loop',
        receiptNumber: 'TXN008',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-22')
      },
      {
        studentName: 'Mary Wilson',
        parentId: parent4._id,
        amount: 1800,
        description: 'Monthly transportation fee - Rural Express',
        route: 'Rural Express',
        receiptNumber: 'TXN009',
        paymentMethod: 'cash',
        transactionType: 'monthly_fee',
        status: 'pending',
        createdAt: new Date('2024-01-25')
      },
      {
        studentName: 'John Brown',
        parentId: parent5._id,
        amount: 1600,
        description: 'Monthly transportation fee - University Shuttle',
        route: 'University Shuttle',
        receiptNumber: 'TXN010',
        paymentMethod: 'online',
        transactionType: 'monthly_fee',
        status: 'completed',
        createdAt: new Date('2024-01-28')
      }
    ];

    for (const transaction of transactionData) {
      const newTransaction = new Transaction(transaction);
      await newTransaction.save();
    }

    console.log('💳 Created transactions');

    console.log('✅ Database seeded successfully!');
    console.log('\n📋 Sample Data Summary:');
    console.log('- Admin User: admin@safego.com (password: password)');
    console.log('- Driver Users: driver1@safego.com, driver2@safego.com (password: password)');
    console.log('- Coordinator: coordinator1@safego.com (password: password)');
    console.log('- Parent Users: parent1@example.com to parent5@example.com (password: password)');
    console.log('- Fee Structures: 5 different routes with pricing');
    console.log('- Vehicles: 4 vehicles (3 active, 1 in maintenance)');
    console.log('- Transactions: 10 sample transactions with various statuses');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}
