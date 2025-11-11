import React from 'react';
import './Notification.css';

const infoIcon = "http://localhost:3845/assets/a496d582ee069971e1fd0846e2a0ad9647c68dd1.svg";
const closeIcon = "http://localhost:3845/assets/58612a5f21c7fc3793df12eb828547250b3e258f.svg";

function InfoFilledIcon({ className }) {
  return (
    <div className={className} data-name="infoFilledIcon" data-node-id="1707:5">
      <img alt="" src={infoIcon} />
    </div>
  );
}

function ButtonIcon({ className }) {
  return (
    <div className={className} data-name="Size=Default, State=Default" data-node-id="2742:12396">
      <div className="icon-wrapper" data-name="icon" data-node-id="2742:12394">
        <img alt="" src={closeIcon} />
      </div>
    </div>
  );
}

function Notification({ className, type = "Info", description = true }) {
  return (
    <div className={className} data-name="Type=Info, Description=True" data-node-id="2976:100">
      <div className="icon-container" data-name="icon" data-node-id="11309:35421">
        <InfoFilledIcon className="info-icon" />
      </div>
      <div className="content" data-name="content" data-node-id="2976:110">
        <p className="title" data-node-id="2976:108">
          Info notification (top right)
        </p>
        {description && (
          <p className="description" data-node-id="2976:111">
            Optional description to clarify notification. Supports multiple lines of text.
          </p>
        )}
      </div>
      <ButtonIcon className="close-button" />
    </div>
  );
}

export default function Notification1() {
  return <Notification className="notification-container" />;
}
