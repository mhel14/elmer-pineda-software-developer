import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle } from 'lucide-react';

interface StatusMessageProps {
	error: string | null;
	success: string | null;
	onClearError?: () => void;
	onClearSuccess?: () => void;
}

export const StatusMessage: React.FC<StatusMessageProps> = ({
	error,
	success,
	onClearError,
	onClearSuccess
}) => {
	// Auto-clear success message
	useEffect(() => {
		if (success && onClearSuccess) {
			const timer = setTimeout(onClearSuccess, 3000);
			return () => clearTimeout(timer);
		}
	}, [success, onClearSuccess]);

	// Auto-clear error message
	useEffect(() => {
		if (error && onClearError) {
			const timer = setTimeout(onClearError, 5000);
			return () => clearTimeout(timer);
		}
	}, [error, onClearError]);

	return (
		<>
			{error && (
				<div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4 mb-6 
                    flex items-start gap-3 animate-fade-in">
					<AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
					<p className="text-red-200">{error}</p>
				</div>
			)}

			{success && (
				<div className="bg-green-500/20 border border-green-500/50 rounded-lg p-4 mb-6 
                    flex items-start gap-3 animate-fade-in">
					<CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
					<p className="text-green-200">{success}</p>
				</div>
			)}
		</>
	);
};
