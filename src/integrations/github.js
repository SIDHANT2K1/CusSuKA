const swytchcode = require('./swytchcode_client');

class GitHubIntegration {
  async searchTechnicalContext(query) {
    return await swytchcode.executeTool('github.search_code', { query });
  }
}

module.exports = new GitHubIntegration();
