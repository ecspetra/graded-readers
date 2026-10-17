import React, { useEffect } from 'react'
import { BrowserRouter as Router } from 'react-router-dom'
import AppContent from './components/AppContent/AppContent'
import { ThemeProvider } from './context/ThemeContext'
import { MOCK_PROGRESS_MAP, MOCK_USER_ID } from './mocks/demoData'
import { useReaderStore } from './store/useReaderStore'

const App: React.FC = () => {
	useEffect(() => {
		// Прогресс чтения пока демо-данные. Засеваем их при каждом старте, чтобы прогресс,
		// сохранённый в браузере от старого каталога (другие id книг и число страниц),
		// не оставлял невалидное состояние.
		useReaderStore.setState({ userId: MOCK_USER_ID, progressMap: MOCK_PROGRESS_MAP })
	}, [])

	return (
		<Router>
			<ThemeProvider>
				<AppContent />
			</ThemeProvider>
		</Router>
	)
}

export default App
