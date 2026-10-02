from typing import Dict, List, Any
from sqlalchemy.orm import Session
from app.connectors.base import BaseSourceConnector
from app.connectors.bis_scheme1_connector import BISScheme1Connector
from app.connectors.bis_scheme2_connector import BISScheme2Connector
from app.connectors.bis_upcoming_qco_connector import BISUpcomingQCOConnector
from app.connectors.bis_lims_connector import BISLimsConnector
from app.connectors.bis_services_connector import BISStandardsConnector, BISManakonlineConnector
from app.core.logging import logger


class ConnectorRegistry:
    def __init__(self):
        self._connectors: Dict[str, BaseSourceConnector] = {}
        self._register_defaults()

    def _register_defaults(self):
        c1 = BISScheme1Connector()
        c2 = BISScheme2Connector()
        c3 = BISUpcomingQCOConnector()
        c4 = BISLimsConnector()
        c5 = BISStandardsConnector()
        c6 = BISManakonlineConnector()

        for c in [c1, c2, c3, c4, c5, c6]:
            self._connectors[c.source_id] = c

    def get_connector(self, source_id: str) -> BaseSourceConnector:
        return self._connectors.get(source_id)

    def list_connectors(self) -> List[Dict[str, Any]]:
        return [c.report_status() for c in self._connectors.values()]

    def sync_source(self, source_id: str, db: Session) -> Dict[str, Any]:
        if source_id == "src-all":
            results = {}
            for sid, connector in self._connectors.items():
                logger.info(f"Running automated sync for connector: {sid}")
                results[sid] = connector.sync(db)
            return {"batch_sync": results}

        connector = self._connectors.get(source_id)
        if not connector:
            raise ValueError(f"Connector '{source_id}' not found.")
        return connector.sync(db)


connector_registry = ConnectorRegistry()
