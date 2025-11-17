import Swal from "sweetalert2";
const iconQuestion = "/assets/icons/person_question.png";
const iconFileCancel = "/assets/icons/file_cancel.png";

export default function useAlertSwal2() {
	const successAlert = ({
		title,
		text,
		time,
	}: {
		title: string;
		text: string;
		time?: number;
	}) => {
		return Swal.fire({
			title,
			text,
			icon: "success",
			background: "#1c1b1b",
			color: "#ffffff",
			// iconHtml: '<img src="' + iconQuestion + '" class="w-96 h-96" />',
			showConfirmButton: false,
			didOpen: () => {
				setTimeout(
					() => {
						Swal.close();
					},
					time ? time : 1000
				);
			},
			didClose: () => {
				Swal.close();
			},
		});
	};

	const errorAlert = ({
		title,
		text,
		time,
	}: {
		title: string;
		text: string;
		time?: number;
	}) => {
		return Swal.fire({
			title,
			text,
			icon: "error",
			showConfirmButton: false,
			background: "#1c1b1b",
			color: "#ffffff",
			didOpen: () => {
				setTimeout(
					() => {
						Swal.close();
					},
					time ? time : 1000
				);
			},
			didClose: () => {
				Swal.close();
			},
		});
	};

	const warningAlert = (
		title: string,
		text: string,
		confirmButton?: string,
		cancelButton?: string
	) => {
		return Swal.fire({
			title,
			text,
			icon: "warning",
			showCancelButton: true,
			confirmButtonColor: "#d33",
			cancelButtonColor: "#4e4e4e",
			cancelButtonText: cancelButton ?? "Cancel",
			confirmButtonText: confirmButton ?? "Yes",
		});
	};

	const infoAlert = (
		title: string,
		text: string,
		confirmButton?: string,
		cancelButton?: string
	) => {
		return Swal.fire({
			title,
			text,
			icon: "info",
			showCancelButton: true,
			cancelButtonText: cancelButton ?? "Cancel",
			confirmButtonText: confirmButton ?? "Yes",
		});
	};

	const questionAlert = (
		title: string,
		text: string,
		confirmButton?: string,
		cancelButton?: string
	) => {
		return Swal.fire({
			title,
			text,
			position: "center",
			allowEscapeKey: true,
			// showClass: {
			//     popup: 'animate__animated animate__fadeInDown animate__faster',
			// },
			// hideClass: {
			//     popup: 'animate__animated animate__fadeOutUp animate__faster',
			// },
			iconHtml: `<div class="flex items-center justify-center rounded-full bg-brand-25 w-20 h-20 mx-auto">
                        <img src="${iconQuestion}" class="w-16 h-16 object-contain" />
                      </div>`,
			showCancelButton: true,
			confirmButtonColor: "var(--brand)",
			cancelButtonColor: "#98a2b3",
			cancelButtonText: cancelButton ?? "Cancel",
			confirmButtonText: confirmButton ?? "Confirm",
			customClass: {
				title: "text-lg font-medium text-gray-900",
				htmlContainer: "text-sm text-gray-500",
				confirmButton: "rounded-lg text-sm px-5 py-2.5",
				cancelButton: "rounded-lg text-sm px-5 py-2.5",
			},
		});
	};

	const questionCancelAlert = (
		title: string,
		text: string,
		confirmButton?: string,
		cancelButton?: string
	) => {
		return Swal.fire({
			title,
			text,
			position: "center",
			allowEscapeKey: true,
			icon: "error",
			// showClass: {
			//     popup: 'animate__animated animate__fadeInDown animate__faster',
			// },
			// hideClass: {
			//     popup: 'animate__animated animate__fadeOutUp animate__faster',
			// },
			iconHtml: `<div class="flex items-center justify-center rounded-full bg-danger-50 w-20 h-20 mx-auto">
                        <img src="${iconFileCancel}" class="w-12 h-12 object-contain" />
                      </div>`,
			showCancelButton: true,
			confirmButtonColor: "#d92d20",
			cancelButtonColor: "#98a2b3",
			cancelButtonText: cancelButton ?? "Cancel",
			confirmButtonText: confirmButton ?? "Confirm",
			customClass: {
				title: "text-lg font-medium text-gray-900",
				htmlContainer: "text-sm text-gray-500",
				confirmButton: "rounded-lg text-sm px-5 py-2.5",
				cancelButton: "rounded-lg text-sm px-5 py-2.5",
			},
		});
	};

	const questionCancelWithNoteAlert = ({
		title,
		text,
		placeholder,
		confirmButton,
		cancelButton,
		denyButton,
	}: {
		title: string;
		text: string;
		placeholder?: string;
		confirmButton?: string;
		cancelButton?: string;
		denyButton?: string;
	}) => {
		return Swal.fire({
			title,
			text,
			position: "center",
			allowEscapeKey: true,
			iconHtml: `<div class="flex items-center justify-center rounded-full bg-danger-50 w-20 h-20 mx-auto">
                        <img src="${iconFileCancel}" class="w-12 h-12 object-contain" />
                      </div>`,
			input: "textarea",
			inputAttributes: {
				autocapitalize: "off",
				autocorrect: "off",
				placeholder: placeholder ?? "Enter cancellation reason...",
				rows: "3",
			},
			showCancelButton: true,
			confirmButtonColor: "#d92d20",
			cancelButtonColor: "#98a2b3",
			confirmButtonText: confirmButton ?? "Confirm Cancel",
			cancelButtonText: cancelButton ?? "Keep",
			showDenyButton: denyButton ? true : false,
			denyButtonText: denyButton ?? "Skip Reason",
			customClass: {
				title: "text-lg font-medium text-gray-900",
				htmlContainer: "text-sm text-gray-500",
				confirmButton: "rounded-lg text-sm px-5 py-2.5",
				cancelButton: "rounded-lg text-sm px-5 py-2.5",
				input: "rounded-lg border-gray-300 text-sm",
			},
			showLoaderOnConfirm: true,
			preConfirm: async (note) => {
				if (!note || note.trim() === "") {
					Swal.showValidationMessage("Please enter a cancellation reason");
					return false;
				}
				return note.trim();
			},
			preDeny: async (note) => {
				if (!note || note.trim() === "") {
					Swal.showValidationMessage("Please enter a cancellation reason");
					return false;
				}
				return note.trim();
			},
			allowOutsideClick: () => !Swal.isLoading(),
		});
	};

	const cancelledAlert = (
		title?: string,
		text?: string,
		placeholder?: string,
		confirmButton?: string,
		cancelButton?: string
	) => {
		return Swal.fire({
			title: title,
			text: text,
			input: "text",
			inputAttributes: {
				autocapitalize: "off",
				autocorrect: "off",
				placeholder: placeholder ?? "Enter your message",
			},
			showCancelButton: true,
			confirmButtonColor: "#d33",
			confirmButtonText: confirmButton ?? "Ok",
			cancelButtonText: cancelButton ?? "Cancel",
			showLoaderOnConfirm: true,
			preConfirm: async (message) => {
				if (!message) {
					Swal.showValidationMessage("Please enter a message");
				}
			},
			allowOutsideClick: () => !Swal.isLoading(),
		});
	};

	return {
		successAlert,
		errorAlert,
		warningAlert,
		infoAlert,
		questionAlert,
		questionCancelAlert,
		questionCancelWithNoteAlert,
		cancelledAlert,
	};
}
