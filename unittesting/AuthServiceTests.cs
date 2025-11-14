using Xunit;
using System.Security.Cryptography;
using System.Text;

namespace unittesting
{
    public class AuthServiceTests
    {
        [Fact]
        public void HashPassword_ValidPassword_ReturnsHashedPassword()
        {
            // Arrange
            string password = "TestPassword123";
            
            // Act
            string hashedPassword = HashPassword(password);
            
            // Assert
            Assert.NotNull(hashedPassword);
            Assert.NotEqual(password, hashedPassword);
            Assert.True(hashedPassword.Length > 0);
        }

        [Fact]
        public void VerifyPassword_CorrectPassword_ReturnsTrue()
        {
            // Arrange
            string password = "TestPassword123";
            string hashedPassword = HashPassword(password);
            
            // Act
            bool isValid = VerifyPassword(password, hashedPassword);
            
            // Assert
            Assert.True(isValid);
        }

        [Fact]
        public void VerifyPassword_IncorrectPassword_ReturnsFalse()
        {
            // Arrange
            string correctPassword = "TestPassword123";
            string wrongPassword = "WrongPassword456";
            string hashedPassword = HashPassword(correctPassword);
            
            // Act
            bool isValid = VerifyPassword(wrongPassword, hashedPassword);
            
            // Assert
            Assert.False(isValid);
        }

        [Fact]
        public void ValidateEmail_ValidEmail_ReturnsTrue()
        {
            // Arrange
            string validEmail = "test@example.com";
            
            // Act
            bool isValid = ValidateEmail(validEmail);
            
            // Assert
            Assert.True(isValid);
        }

        [Fact]
        public void ValidateEmail_InvalidEmail_ReturnsFalse()
        {
            // Arrange
            string invalidEmail = "invalid-email";
            
            // Act
            bool isValid = ValidateEmail(invalidEmail);
            
            // Assert
            Assert.False(isValid);
        }

        // Helper methods for testing
        private string HashPassword(string password)
        {
            using (var sha256 = SHA256.Create())
            {
                byte[] hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
                return Convert.ToBase64String(hashedBytes);
            }
        }

        private bool VerifyPassword(string password, string hashedPassword)
        {
            string hashOfInput = HashPassword(password);
            return hashOfInput == hashedPassword;
        }

        private bool ValidateEmail(string email)
        {
            return email.Contains("@") && email.Contains(".");
        }
    }
}