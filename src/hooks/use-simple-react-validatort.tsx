import { useMemo, useReducer } from "react";
import SimpleReactValidator from "simple-react-validator";

export default function useSimpleReactValidator(
	passInOptions = {}
): [SimpleReactValidator, React.DispatchWithoutAction] {
	const [ignored, forceUpdate] = useReducer((x) => x + 1, 0);

	// Buat validator baru setiap kali passInOptions berubah (termasuk messages)
	const validator = useMemo(() => {
		return new SimpleReactValidator({
			...passInOptions,
			autoForceUpdate: { forceUpdate },
		});
	}, [JSON.stringify(passInOptions)]); // agar memo merespon perubahan dalam objek messages

	return [validator, forceUpdate];
}
