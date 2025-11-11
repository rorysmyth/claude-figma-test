import React from 'react';
import './Frame.css';

export default function Frame() {
  return (
    <div className="frame-container" data-node-id="1:5">
      <div className="box box-1" data-node-id="0:3" />
      <div className="box box-2" data-node-id="1:2" />
      <div className="box box-3" data-node-id="1:3" />
      <div className="box box-4" data-node-id="1:4" />
    </div>
  );
}
