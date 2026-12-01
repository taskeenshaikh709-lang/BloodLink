import os
from dotenv import load_dotenv
from app import create_app
from app.config import DevelopmentConfig, ProductionConfig

load_dotenv()

env_name = os.environ.get('FLASK_ENV', 'development').lower()
config_cls = ProductionConfig if env_name == 'production' else DevelopmentConfig
app = create_app(config_cls)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=(env_name != 'production'))
