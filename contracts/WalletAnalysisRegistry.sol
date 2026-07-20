// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract WalletAnalysisRegistry {
    struct Analysis {
        address wallet;
        address analyst;
        uint256 timestamp;
        uint8 priority;
        uint8 activityScore;
        string status;
        string summary;
        string mainAction;
        string[] alerts;
        string[] recommendations;
    }

    mapping(address => Analysis[]) private _analysesByWallet;

    event AnalysisRecorded(
        address indexed wallet,
        address indexed analyst,
        uint256 indexed analysisId,
        uint8 priority,
        uint8 activityScore,
        string status,
        string summary,
        string mainAction
    );

    function recordAnalysis(
        address wallet,
        uint8 priority,
        uint8 activityScore,
        string calldata status,
        string calldata summary,
        string calldata mainAction,
        string[] calldata alerts,
        string[] calldata recommendations
    ) external returns (uint256 analysisId) {
        require(wallet != address(0), "WalletAnalysisRegistry: invalid wallet");
        require(activityScore <= 100, "WalletAnalysisRegistry: invalid score");
        require(priority <= 2, "WalletAnalysisRegistry: invalid priority");

        Analysis storage analysis = _analysesByWallet[wallet].push();
        analysis.wallet = wallet;
        analysis.analyst = msg.sender;
        analysis.timestamp = block.timestamp;
        analysis.priority = priority;
        analysis.activityScore = activityScore;
        analysis.status = status;
        analysis.summary = summary;
        analysis.mainAction = mainAction;

        _copyStrings(alerts, analysis.alerts);
        _copyStrings(recommendations, analysis.recommendations);

        analysisId = _analysesByWallet[wallet].length - 1;
        emit AnalysisRecorded(wallet, msg.sender, analysisId, priority, activityScore, status, summary, mainAction);
    }

    function getAnalysisCount(address wallet) external view returns (uint256) {
        return _analysesByWallet[wallet].length;
    }

    function getAnalysis(address wallet, uint256 index) external view returns (Analysis memory) {
        require(index < _analysesByWallet[wallet].length, "WalletAnalysisRegistry: analysis not found");
        return _analysesByWallet[wallet][index];
    }

    function getLatestAnalysis(address wallet) external view returns (Analysis memory) {
        require(_analysesByWallet[wallet].length > 0, "WalletAnalysisRegistry: no analysis");
        return _analysesByWallet[wallet][_analysesByWallet[wallet].length - 1];
    }

    function _copyStrings(string[] calldata source, string[] storage target) private {
        for (uint256 i = 0; i < source.length; i++) {
            target.push(source[i]);
        }
    }
}
