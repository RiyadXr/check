
import React, { useState } from 'react';
import PlusIcon from './components/icons/PlusIcon';
import MinusIcon from './components/icons/MinusIcon';

const Home: React.FC = () => {
    const [unstagedFiles, setUnstagedFiles] = useState([
        'MainApp.tsx',
        'components/SignUpFlow.tsx',
        'services/firestore.ts',
        'index.html',
        'types.ts',
        'Home.tsx',
    ]);
    const [stagedFiles, setStagedFiles] = useState<string[]>([]);
    const [commitMessage, setCommitMessage] = useState('');

    const handleStage = (file: string) => {
        setUnstagedFiles(unstagedFiles.filter(f => f !== file));
        setStagedFiles([...stagedFiles, file].sort());
    };

    const handleUnstage = (file: string) => {
        setStagedFiles(stagedFiles.filter(f => f !== file));
        setUnstagedFiles([...unstagedFiles, file].sort());
    };
    
    const handleStageAll = () => {
        setStagedFiles([...stagedFiles, ...unstagedFiles].sort());
        setUnstagedFiles([]);
    };
    
    const handleUnstageAll = () => {
        setUnstagedFiles([...unstagedFiles, ...stagedFiles].sort());
        setStagedFiles([]);
    };

    const handleCommit = () => {
        if (stagedFiles.length === 0) {
            alert('Error: No files staged for commit.');
            return;
        }
        if (!commitMessage.trim()) {
            alert('Error: Please enter a commit message.');
            return;
        }

        alert(`Commit successful!\n\nMessage: "${commitMessage.trim()}"\n\nFiles Committed:\n- ${stagedFiles.join('\n- ')}`);
        setStagedFiles([]);
        setCommitMessage('');
    };

    const FileListItem = ({ file, onAction, actionIcon: ActionIcon, actionText, actionColor }: {file: string, onAction: (file: string) => void, actionIcon: React.FC<any>, actionText: string, actionColor: string}) => (
        <div className="flex items-center justify-between p-2 rounded-lg hover:bg-surfaceHighlight group">
            <span className="text-sm font-mono text-textMain">{file}</span>
            <button 
                onClick={() => onAction(file)}
                className={`flex items-center gap-1.5 ${actionColor} hover:bg-opacity-10 px-2.5 py-1 rounded-md transition-colors text-xs font-bold`}
            >
                <ActionIcon className="w-3 h-3" />
                <span>{actionText}</span>
            </button>
        </div>
    );
    
    return (
        <div className="p-4 md:p-8 h-full overflow-y-auto hide-scrollbar bg-background">
            <h1 className="text-2xl font-bold font-display text-textMain mb-6">Source Control</h1>
            
            <div className="space-y-6 max-w-3xl mx-auto">
                {/* Commit Area */}
                <div className="bg-surface rounded-2xl border border-border p-4 shadow-sm">
                    <p className="text-xs text-textMuted mb-3 text-center px-4">
                        Stage files from the 'Changes' section below, write a message, and then commit.
                    </p>
                    <textarea
                        value={commitMessage}
                        onChange={(e) => setCommitMessage(e.target.value)}
                        placeholder="Commit message..."
                        rows={3}
                        className="w-full bg-surfaceHighlight border border-border rounded-lg p-3 text-sm text-textMain focus:outline-none focus:border-primary-500 transition-colors"
                    />
                    <button
                        onClick={handleCommit}
                        disabled={stagedFiles.length === 0 || !commitMessage.trim()}
                        className="w-full mt-3 py-2.5 bg-primary-600 text-white font-bold rounded-lg hover:bg-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Commit
                    </button>
                </div>

                {/* Staged Changes */}
                {stagedFiles.length > 0 && (
                     <div className="bg-surface rounded-2xl border border-border shadow-sm">
                        <div className="flex justify-between items-center p-3 border-b border-border">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-textMuted">Staged Changes</h2>
                            <button 
                                onClick={handleUnstageAll}
                                className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold text-textMuted hover:bg-surfaceHighlight hover:text-textMain transition-colors" title="Unstage All Changes"
                            >
                                <MinusIcon className="w-3 h-3" />
                                <span>Unstage All</span>
                            </button>
                        </div>
                        <div className="p-2 space-y-1">
                            {stagedFiles.map(file => (
                                <FileListItem key={file} file={file} onAction={handleUnstage} actionIcon={MinusIcon} actionText="Unstage" actionColor="text-rose-500 bg-rose-500/5" />
                            ))}
                        </div>
                    </div>
                )}
               
                {/* Unstaged Changes */}
                {unstagedFiles.length > 0 && (
                    <div className="bg-surface rounded-2xl border border-border shadow-sm">
                        <div className="flex justify-between items-center p-3 border-b border-border">
                            <h2 className="text-sm font-bold uppercase tracking-wider text-textMuted">Changes</h2>
                             <button 
                                onClick={handleStageAll}
                                className="flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-bold text-textMuted hover:bg-surfaceHighlight hover:text-textMain transition-colors" title="Stage All Changes"
                            >
                                <PlusIcon className="w-3 h-3" />
                                <span>Stage All</span>
                            </button>
                        </div>
                        <div className="p-2 space-y-1">
                            {unstagedFiles.map(file => (
                                <FileListItem key={file} file={file} onAction={handleStage} actionIcon={PlusIcon} actionText="Stage" actionColor="text-primary-600 bg-primary-500/5" />
                            ))}
                        </div>
                    </div>
                )}

                {stagedFiles.length === 0 && unstagedFiles.length === 0 && (
                    <div className="text-center py-16 text-textMuted opacity-60">
                        <p>No changes detected.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
