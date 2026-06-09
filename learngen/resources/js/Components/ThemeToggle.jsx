import { useState, useEffect } from 'react'
import { Sun, Moon } from 'lucide-react'

export default function ThemeToggle() {
	const [theme, setTheme] = useState('dark')

	useEffect(() => {
		const isLight = document.documentElement.classList.contains('light')
		setTheme(isLight ? 'light' : 'dark')
	}, [])

	const handleToggleTheme = () => {
		const newTheme = theme === 'dark' ? 'light' : 'dark'
		setTheme(newTheme)
		localStorage.setItem('theme', newTheme)

		if (newTheme === 'light') {
			document.documentElement.classList.add('light')
			document.documentElement.classList.remove('dark')
		} else {
			document.documentElement.classList.add('dark')
			document.documentElement.classList.remove('light')
		}
	}

	return (
		<button
			onClick={handleToggleTheme}
			className="flex h-9 w-9 items-center justify-center rounded-xl border border-brand-pale/10 bg-brand-surface/30 text-brand-pale transition-all duration-300 hover:border-brand-accent/30 hover:bg-brand-surface/50"
			title={
				theme === 'dark'
					? 'Switch to Light Mode'
					: 'Switch to Dark Mode'
			}
			aria-label="Toggle theme"
		>
			{theme === 'dark' ? (
				<Sun className="h-[18px] w-[18px] text-brand-accent" />
			) : (
				<Moon className="h-[18px] w-[18px] text-brand-accent" />
			)}
		</button>
	)
}
