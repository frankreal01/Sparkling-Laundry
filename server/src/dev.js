// Local development only: node src/dev.js (needs the variables from .env.example)
import app from './app.js'

app.listen(process.env.PORT || 4000, () => console.log('API running on http://localhost:' + (process.env.PORT || 4000)))
