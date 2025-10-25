const bcrypt = require('bcryptjs');

async function testPassword() {
  const hash = '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi';
  
  // 测试常见密码
  const passwords = ['password', 'admin123', 'user123', '123456'];
  
  for (const pwd of passwords) {
    const isValid = await bcrypt.compare(pwd, hash);
    console.log(`Password "${pwd}" is valid: ${isValid}`);
  }
}

testPassword().catch(console.error);
