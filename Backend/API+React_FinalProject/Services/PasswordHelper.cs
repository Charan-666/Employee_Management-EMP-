using System.Security.Cryptography;
using System.Text;

namespace API_React_FinalProject.Services
{
    public static class PasswordHelper
    {
        public static string HashPassword(string password)
        {
            using var rng = RandomNumberGenerator.Create();
            var salt = new byte[16];
            rng.GetBytes(salt);

            using var pbkdf2 = new Rfc2898DeriveBytes(password, salt, 10000, HashAlgorithmName.SHA256);
            var hash = pbkdf2.GetBytes(32);

            var hashBytes = new byte[48];
            Array.Copy(salt, 0, hashBytes, 0, 16);
            Array.Copy(hash, 0, hashBytes, 16, 32);

            return Convert.ToBase64String(hashBytes);
        }

        // Generate proper hashes for seeded data
        public static void GenerateSeededHashes()
        {
            Console.WriteLine($"Admin hash: {HashPassword("admin123")}");
            Console.WriteLine($"HR hash: {HashPassword("hr123")}");
            Console.WriteLine($"Employee hash: {HashPassword("emp123")}");
        }
    }
}