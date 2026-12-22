import { Button, Dropdown } from 'antd'
import { EllipsisVertical, Trash2 } from 'lucide-react'

interface MoreMenuProps {
  /** Names the item it belongs to, e.g. "More options for Biology" */
  label: string
  onDelete: () => void
}

const MoreMenu = ({ label, onDelete }: MoreMenuProps) => (
  // React passes clicks in the popup up to parent elements, so stop them here
  <div className="shrink-0" onClick={(event) => event.stopPropagation()}>
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{
        items: [
          {
            key: 'delete',
            icon: <Trash2 size={16} />,
            label: 'Delete',
            danger: true,
            onClick: onDelete,
          },
        ],
      }}
    >
      <Button
        type="text"
        icon={<EllipsisVertical size={20} />}
        aria-label={label}
      />
    </Dropdown>
  </div>
)

export default MoreMenu
