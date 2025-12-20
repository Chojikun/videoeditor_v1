export const menuNavigation = [
	{
		name: "Home",
		href: "/",
		isLoginRequired: false,
		hideWhenLoggedIn: true,
	},
	{
		name: "Dashboard",
		href: "/dashboard",
		isLoginRequired: true,
		hideWhenLoggedIn: false,
	},
	{
		name: "Pricing",
		href: "/pricing",
		isLoginRequired: false,
		hideWhenLoggedIn: false,
	},
	// {
	// 	name: "Docs",
	// 	href: "/generate",
	// },
	{
		name: "About",
		href: "/about",
		isLoginRequired: false,
		hideWhenLoggedIn: false,
	},
];
