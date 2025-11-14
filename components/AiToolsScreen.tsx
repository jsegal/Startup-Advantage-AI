import React from 'react';

const tools = [
  {
    category: 'Content & Video Creation',
    items: [
      { name: 'Abacus AI', description: 'All-in-one AI creativity platform with hundreds of AI models & vibe coding for one low price.', link: 'https://bit.ly/try-abacus-ai' },
      { name: 'HeyGen', description: 'Create realistic talking avatars and custom video ads featuring avatars and even your own digital clones.', link: 'https://www.heygen.com/?sid=rewardful&via=leonard-segal' },
    ]
  },
  {
    category: 'Marketing & Sales',
    items: [
      { name: 'Go High Level', description: 'An all-in-one platform for agencies to manage clients, leads, websites, funnels, and more.', link: 'https://www.gohighlevel.com/' },
    ]
  },
  {
    category: 'Business Operations & Support',
    items: [
      { name: 'Fiverr', description: 'Marketplace to find top-rated business coaches and experts for specific tasks.', link: 'https://go.fiverr.com/visit/?bta=822551&brand=fiverrmarketplace' },
      { name: 'TKOwners Success Mastermind', description: 'A community for guidance and support in building profitable startups with expert mentorship.', link: 'https://bit.ly/success-group' },
    ]
  }
];

const AiToolsScreen: React.FC = () => {
  return (
    <div>
      <h1 style={{ fontSize: '28pt', color: 'black', fontWeight: 500, textAlign: 'center', marginBottom: '1em' }}>Best AI & Business Tools</h1>
      <p className="text-center text-lg mb-10 text-brand-report-text">A curated list of the top tools to help you automate, optimize, and succeed.</p>
      
      {tools.map((category, index) => (
        <div key={index} className="mb-12">
          <h2 className="text-2xl font-bold text-brand-report-heading border-b-2 border-brand-primary pb-2 mb-6">{category.category}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {category.items.map((tool, toolIndex) => (
              <div key={toolIndex} className="bg-gray-50 p-6 rounded-lg shadow-md flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-xl text-brand-primary mb-2">{tool.name}</h3>
                  <p className="text-brand-report-text">{tool.description}</p>
                </div>
                <a 
                  href={tool.link} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="mt-4 inline-block text-center bg-brand-secondary text-white font-semibold py-2 px-4 rounded-md hover:bg-green-600 transition-colors"
                >
                  Visit Site
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default AiToolsScreen;