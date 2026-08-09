const notionIntegration = require('../integrations/notion');

class KnowledgeRetriever {
  async retrieve(analysis) {
    const query = `${analysis.subject} ${analysis.extracted_context.summary}`;
    const result = await notionIntegration.searchKnowledge(query);
    
    return {
      query,
      articles: result.articles,
      primary_article: result.articles[0] || null,
      retrieved_at: new Date().toISOString()
    };
  }
}

module.exports = new KnowledgeRetriever();
