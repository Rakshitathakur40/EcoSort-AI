
WASTE_RECOMMENDATIONS = {
    "plastic": {
        "waste_type": "Recyclable",
        "label": "Plastic",
        "bin": "Blue Dry Waste / Recycling Bin",
        "bin_color": "#2563EB",
        "action": "Empty and clean the plastic container before recycling. Check local recycling rules.",
        "tips": [
            "Remove leftover food or liquid.",
            "Keep recyclable plastic separate from general waste.",
            "Check the recycling symbol and local collection rules."
        ]
    },

    "paper": {
        "waste_type": "Recyclable",
        "label": "Paper",
        "bin": "Blue Dry Waste / Recycling Bin",
        "bin_color": "#2563EB",
        "action": "Keep paper clean and dry before placing it in the recycling bin.",
        "tips": [
            "Avoid mixing paper with wet waste.",
            "Remove plastic covers and other non-paper materials.",
            "Reuse paper whenever possible."
        ]
    },

    "cardboard": {
        "waste_type": "Recyclable",
        "label": "Cardboard",
        "bin": "Blue Dry Waste / Recycling Bin",
        "bin_color": "#2563EB",
        "action": "Flatten cardboard boxes and keep them dry for recycling.",
        "tips": [
            "Remove tape and packaging materials where possible.",
            "Do not recycle cardboard contaminated with food or oil.",
            "Flatten boxes to save storage space."
        ]
    },

    "glass": {
        "waste_type": "Recyclable",
        "label": "Glass",
        "bin": "Blue Dry Waste / Recycling Bin",
        "bin_color": "#2563EB",
        "action": "Separate glass containers and follow local glass collection guidelines.",
        "tips": [
            "Empty glass containers.",
            "Keep broken glass separate and handle it carefully.",
            "Do not mix glass with regular recyclable materials unless local rules allow it."
        ]
    },

    "metal": {
        "waste_type": "Recyclable",
        "label": "Metal",
        "bin": "Blue Dry Waste / Recycling Bin",
        "bin_color": "#2563EB",
        "action": "Separate clean metal cans and containers for metal recycling.",
        "tips": [
            "Empty containers before recycling.",
            "Separate different metal items when required.",
            "Do not place sharp metal objects loosely in collection bins."
        ]
    },

    "organic": {
        "waste_type": "Biodegradable",
        "label": "Organic",
        "bin": "Green Wet Waste / Compost Bin",
        "bin_color": "#16A34A",
        "action": "Place suitable food scraps and garden waste in an organic waste collection bin.",
        "tips": [
            "Separate organic waste from plastic and metal.",
            "Use a composting facility where available.",
            "Follow local rules about accepted organic materials."
        ]
    },

    "e_waste": {
        "waste_type": "Special Disposal",
        "label": "E-Waste",
        "bin": "Authorized E-Waste Collection Centre",
        "bin_color": "#64748B",
        "action": "Take electronic waste to an authorized e-waste collection facility.",
        "tips": [
            "Do not mix electronic waste with household waste.",
            "Use an authorized collection or recycling facility.",
            "Remove personal data from devices before handing them over."
        ]
    }
}


def get_recommendation(category):
    """
    Return waste classification and disposal recommendations.
    """

    # Normalize category name
    category = (
        str(category)
        .strip()
        .lower()
        .replace("-", "_")
        .replace(" ", "_")
    )

    # Find recommendation
    recommendation = WASTE_RECOMMENDATIONS.get(category)

    # Handle unknown category
    if recommendation is None:
        return {
            "waste_type": "Unknown",
            "label": "Unclassified",
            "bin": "General Waste Collection",
            "bin_color": "#6B7280",
            "action": (
                "The waste category could not be identified. "
                "Check with your local waste collection service."
            ),
            "tips": [
                "Keep the item separate until its category is confirmed.",
                "Follow local waste disposal guidelines."
            ]
        }

    return recommendation
