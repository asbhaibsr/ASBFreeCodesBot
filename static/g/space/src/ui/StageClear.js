/* 3D Shooting Game © 2024 hayato-kishikawa — MIT License (LICENSE dekho). ASB Games ke liye browser JS me badla + phone controls. */
export class StageClear {
    root;
    onRestart;
    onContinue;
    actionButton;
    visible = false;
    isFinalStage = false;
    constructor(options){
        this.onRestart = options.onRestart;
        this.onContinue = options.onContinue;
        this.root = document.createElement('div');
        this.root.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: none;
      justify-content: center;
      align-items: center;
      background: rgba(0, 0, 0, 0.85);
      z-index: 1000;
      font-family: monospace;
      color: #fff;
    `;
        const content = document.createElement('div');
        content.style.cssText = `
      text-align: center;
    `;
        const title = document.createElement('h1');
        title.textContent = 'BOSS DEFEATED!';
        title.style.cssText = `
      font-size: 48px;
      margin: 0 0 20px 0;
      color: #10b981;
      text-shadow: 3px 3px 6px rgba(0, 0, 0, 0.8);
    `;
        const scoreDisplay = document.createElement('div');
        scoreDisplay.id = 'stage-clear-score';
        scoreDisplay.style.cssText = `
      font-size: 24px;
      margin-bottom: 15px;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
    `;
        const bossCoreDisplay = document.createElement('div');
        bossCoreDisplay.id = 'stage-clear-cores';
        bossCoreDisplay.style.cssText = `
      font-size: 20px;
      margin-bottom: 40px;
      color: #8b5cf6;
      text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.8);
    `;
        this.actionButton = document.createElement('button');
        this.actionButton.textContent = 'CONTINUE (Space)';
        this.actionButton.style.cssText = `
      font-family: monospace;
      font-size: 20px;
      padding: 12px 40px;
      background: #10b981;
      color: #fff;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
      transition: background 0.2s;
    `;
        this.actionButton.addEventListener('mouseenter', ()=>{
            this.actionButton.style.background = '#059669';
        });
        this.actionButton.addEventListener('mouseleave', ()=>{
            this.actionButton.style.background = '#10b981';
        });
        this.actionButton.addEventListener('click', ()=>this.handleAction());
        content.appendChild(title);
        content.appendChild(scoreDisplay);
        content.appendChild(bossCoreDisplay);
        content.appendChild(this.actionButton);
        this.root.appendChild(content);
        options.container.appendChild(this.root);
    }
    show(finalScore, bossCoresGained, isFinalStage = false) {
        this.isFinalStage = isFinalStage;
        const scoreDisplay = this.root.querySelector('#stage-clear-score');
        scoreDisplay.textContent = `${isFinalStage ? 'Final Score' : 'Score'}: ${finalScore}`;
        const coreDisplay = this.root.querySelector('#stage-clear-cores');
        coreDisplay.textContent = `+${bossCoresGained} Boss Core${bossCoresGained !== 1 ? 's' : ''}`;
        if (isFinalStage) {
            this.actionButton.textContent = 'RESTART (R)';
        } else {
            this.actionButton.textContent = 'CONTINUE (Space)';
        }
        this.root.style.display = 'flex';
        this.visible = true;
    }
    hide() {
        this.root.style.display = 'none';
        this.visible = false;
    }
    isVisible() {
        return this.visible;
    }
    handleAction() {
        this.hide();
        if (this.isFinalStage) {
            this.onRestart();
        } else {
            this.onContinue?.();
        }
    }
    dispose() {
        this.root.remove();
    }
}
