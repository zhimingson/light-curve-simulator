#include "VBMicrolensingLibrary.h"
#include <vector>

static VBMicrolensing *engine() {
    static VBMicrolensing *vbm = [] {
        auto *created = new VBMicrolensing;
        created->Tol = created->RelTol = 1e-4;
        created->LoadESPLTable("/ESPL.tbl");
        return created;
    }();
    return vbm;
}

extern "C" {
void binary_light_curve(double *parameters, double *time, double *magnification, int count) {
    std::vector<double> y1(count), y2(count);
    engine()->BinaryLightCurve(parameters, time, magnification, y1.data(), y2.data(), count);
}

double finite_source(double u, double rho) { return engine()->ESPLMag2(u, rho); }
}
