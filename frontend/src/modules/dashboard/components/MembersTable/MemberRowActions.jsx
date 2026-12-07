import React from 'react';
import { FiEdit2 } from 'react-icons/fi';
import Button from '@/shared/components/ui/Button/Button';

const MemberRowActions = ({ user, onEdit }) => {
    return (
        <div className="flex items-center justify-end gap-1.5 opacity-100 sm:opacity-80 sm:group-hover:opacity-100 transition-opacity">
            {/* Universal edit button — always visible */}
            <Button
                type="button"
                variant="ghost"
                size="sm"
                iconOnly
                onClick={() => onEdit && onEdit(user)}
                className="text-primary bg-primary/10 hover:bg-primary/20"
                title="Edit Member"
                aria-label={`Edit ${user?.name || 'Member'}`}
            >
                <FiEdit2 size={16} aria-hidden="true" />
            </Button>
        </div>
    );
};

export default React.memo(MemberRowActions);
