const swytchcode = require('./swytchcode_client');
const fs = require('fs');
const path = require('path');

class NotionIntegration {
  constructor() {
    const kbPath = path.join(__dirname, '../data/knowledge_base.json');
    this.localKB = JSON.parse(fs.readFileSync(kbPath, 'utf8'));
  }

  async searchKnowledge(query) {
    const swxResult = await swytchcode.executeTool('notion.search', { query });
    
    // Perform local domain search on healthcare knowledge base
    const lowerQ = query.toLowerCase();
    const matches = this.localKB.filter(item => {
      const matchText = `${item.title} ${item.content} ${item.keywords.join(' ')}`.toLowerCase();
      return lowerQ.split(' ').some(word => word.length > 2 && matchText.includes(word));
    });

    return {
      swytchcode_result: swxResult,
      articles: matches.length > 0 ? matches : [this.localKB[0]]
    };
  }

  async createKnowledgePage(articleData) {
    return await swytchcode.executeTool('notion.create_page', {
      title: articleData.title,
      category: articleData.category,
      content: articleData.content
    });
  }
}

module.exports = new NotionIntegration();
